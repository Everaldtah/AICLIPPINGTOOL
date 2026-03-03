"""Flask web application for AI Video Clipper"""

import os
import json
from pathlib import Path
from flask import Flask, render_template, request, jsonify, send_file
from flask_socketio import SocketIO, emit
import threading

from aiclipper.downloader import VideoDownloader
from aiclipper.analyzer import ViralAnalyzer
from aiclipper.clipper import VideoClipper
from aiclipper.social import SocialPosterManager

app = Flask(__name__, template_folder='web/templates', static_folder='web/static')
app.config['SECRET_KEY'] = 'aiclipper-secret-key'
socketio = SocketIO(app, cors_allowed_origins="*")

# Ensure directories exist
Path("./downloads").mkdir(exist_ok=True)
Path("./clips").mkdir(exist_ok=True)
Path("./uploads").mkdir(exist_ok=True)

# Global state
processing_jobs = {}


@app.route('/')
def index():
    """Main dashboard"""
    return render_template('index.html')


@app.route('/api/download', methods=['POST'])
def download_video():
    """Download video from URL"""
    data = request.json
    url = data.get('url')
    platform = data.get('platform', 'auto')
    
    if not url:
        return jsonify({'error': 'URL required'}), 400
    
    try:
        downloader = VideoDownloader()
        
        # Get info first
        info = downloader.get_video_info(url)
        
        # Start download in background
        job_id = str(hash(url))
        
        def download_task():
            try:
                socketio.emit('status', {'job_id': job_id, 'status': 'downloading'})
                path = downloader.download(url, platform)
                socketio.emit('complete', {
                    'job_id': job_id,
                    'status': 'complete',
                    'path': path,
                    'info': info
                })
            except Exception as e:
                socketio.emit('error', {'job_id': job_id, 'error': str(e)})
        
        thread = threading.Thread(target=download_task)
        thread.start()
        
        return jsonify({
            'job_id': job_id,
            'status': 'started',
            'info': info
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze', methods=['POST'])
def analyze_video():
    """Analyze video for viral clips"""
    data = request.json
    video_path = data.get('video_path')
    min_duration = data.get('min_duration', 15)
    max_duration = data.get('max_duration', 180)
    
    if not video_path or not Path(video_path).exists():
        return jsonify({'error': 'Video not found'}), 404
    
    try:
        analyzer = ViralAnalyzer()
        clips = analyzer.analyze(
            video_path,
            min_duration=min_duration,
            max_duration=max_duration,
            top_k=5
        )
        
        return jsonify({
            'status': 'success',
            'clips': clips,
            'video_path': video_path
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/clip', methods=['POST'])
def create_clip():
    """Create video clip"""
    data = request.json
    video_path = data.get('video_path')
    start = data.get('start')
    end = data.get('end')
    platform = data.get('platform', 'tiktok')
    add_subtitles = data.get('add_subtitles', False)
    
    if not all([video_path, start is not None, end is not None]):
        return jsonify({'error': 'Missing parameters'}), 400
    
    try:
        clipper = VideoClipper()
        output_path = clipper.create_clip(
            video_path,
            start,
            end,
            platform=platform,
            add_subtitles=add_subtitles
        )
        
        return jsonify({
            'status': 'success',
            'clip_path': output_path
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/clips', methods=['GET'])
def list_clips():
    """List all generated clips"""
    clips_dir = Path("./clips")
    clips = []
    
    for clip_file in clips_dir.glob("*.mp4"):
        clips.append({
            'name': clip_file.name,
            'path': str(clip_file),
            'size': clip_file.stat().st_size,
            'created': clip_file.stat().st_mtime
        })
    
    return jsonify({'clips': clips})


@app.route('/api/post', methods=['POST'])
def post_to_social():
    """Post clip to social media"""
    data = request.json
    clip_path = data.get('clip_path')
    caption = data.get('caption', '')
    platforms = data.get('platforms', [])
    
    if not clip_path or not Path(clip_path).exists():
        return jsonify({'error': 'Clip not found'}), 404
    
    try:
        poster = SocialPosterManager()
        results = poster.post(clip_path, caption, platforms)
        
        return jsonify({
            'status': 'success',
            'results': results
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/process', methods=['POST'])
def full_process():
    """Full pipeline: download, analyze, clip, post"""
    data = request.json
    url = data.get('url')
    platforms = data.get('platforms', [])
    caption = data.get('caption', '')
    
    job_id = str(hash(url + str(os.urandom(8))))
    
    def process_task():
        try:
            # Download
            socketio.emit('progress', {
                'job_id': job_id,
                'step': 'download',
                'progress': 0
            })
            
            downloader = VideoDownloader()
            video_path = downloader.download(url)
            
            socketio.emit('progress', {
                'job_id': job_id,
                'step': 'analyze',
                'progress': 33
            })
            
            # Analyze
            analyzer = ViralAnalyzer()
            clips = analyzer.analyze(video_path, top_k=3)
            
            socketio.emit('progress', {
                'job_id': job_id,
                'step': 'clip',
                'progress': 66
            })
            
            # Create clips
            clipper = VideoClipper()
            created_clips = clipper.create_clips(video_path, clips, platform='tiktok')
            
            # Post if platforms specified
            if platforms and created_clips:
                socketio.emit('progress', {
                    'job_id': job_id,
                    'step': 'post',
                    'progress': 90
                })
                
                poster = SocialPosterManager()
                for clip in created_clips:
                    poster.post(clip['path'], caption, platforms)
            
            socketio.emit('complete', {
                'job_id': job_id,
                'clips': created_clips,
                'status': 'success'
            })
            
        except Exception as e:
            socketio.emit('error', {
                'job_id': job_id,
                'error': str(e)
            })
    
    thread = threading.Thread(target=process_task)
    thread.start()
    
    return jsonify({
        'job_id': job_id,
        'status': 'processing'
    })


@app.route('/clips/<path:filename>')
def serve_clip(filename):
    """Serve clip file"""
    return send_file(f"./clips/{filename}")


@socketio.on('connect')
def handle_connect():
    print('Client connected')


@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')


if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)