"""AI-powered viral moment detection"""

import numpy as np
import cv2
import librosa
from pathlib import Path
from typing import List, Dict, Tuple, Optional
import json


class ViralAnalyzer:
    """Analyze video to find viral/engaging moments"""
    
    def __init__(self, model_path: Optional[str] = None, use_gpu: bool = False):
        self.use_gpu = use_gpu
        self.device = "cuda" if use_gpu else "cpu"
        
        # Analysis weights
        self.weights = {
            'audio_energy': 0.25,
            'visual_change': 0.25,
            'speech_sentiment': 0.20,
            'engagement_patterns': 0.20,
            'duration_optimal': 0.10
        }
    
    def analyze(self, video_path: str, min_duration: int = 15, 
                max_duration: int = 180, top_k: int = 5) -> List[Dict]:
        """
        Analyze video and return top viral clips
        
        Args:
            video_path: Path to video file
            min_duration: Minimum clip duration in seconds
            max_duration: Maximum clip duration in seconds
            top_k: Number of top clips to return
            
        Returns:
            List of clip dictionaries with timestamps and scores
        """
        print(f"🔍 Analyzing video: {video_path}")
        
        # Extract features
        audio_features = self._analyze_audio(video_path)
        visual_features = self._analyze_visual(video_path)
        speech_features = self._analyze_speech(video_path)
        
        # Calculate viral scores
        scores = self._calculate_viral_scores(
            audio_features, visual_features, speech_features,
            min_duration, max_duration
        )
        
        # Find best segments
        clips = self._find_best_segments(scores, min_duration, max_duration, top_k)
        
        print(f"✅ Found {len(clips)} viral clips")
        return clips
    
    def _analyze_audio(self, video_path: str) -> np.ndarray:
        """Extract audio features (energy, peaks, etc.)"""
        print("🎵 Analyzing audio...")
        
        # Extract audio using moviepy
        try:
            from moviepy.editor import VideoFileClip
        except ImportError:
            raise ImportError("moviepy not installed. Run: pip install moviepy")
        
        video = VideoFileClip(video_path)
        audio = video.audio
        
        if audio is None:
            return np.zeros(int(video.duration))
        
        # Extract audio array
        fps = 44100
        audio_array = audio.to_soundarray(fps=fps)
        
        # Convert to mono
        if len(audio_array.shape) > 1:
            audio_array = np.mean(audio_array, axis=1)
        
        # Calculate RMS energy
        hop_length = 512
        frame_length = 1024
        
        energy = []
        for i in range(0, len(audio_array) - frame_length, hop_length):
            frame = audio_array[i:i+frame_length]
            rms = np.sqrt(np.mean(frame**2))
            energy.append(rms)
        
        # Normalize
        energy = np.array(energy)
        if energy.max() > 0:
            energy = energy / energy.max()
        
        # Convert to per-second scores
        samples_per_second = len(energy) / video.duration
        seconds = int(video.duration)
        per_second = []
        
        for i in range(seconds):
            start_idx = int(i * samples_per_second)
            end_idx = int((i + 1) * samples_per_second)
            if start_idx < len(energy):
                per_second.append(np.mean(energy[start_idx:end_idx]))
            else:
                per_second.append(0)
        
        video.close()
        return np.array(per_second)
    
    def _analyze_visual(self, video_path: str) -> np.ndarray:
        """Extract visual features (scene changes, motion, faces)"""
        print("🎬 Analyzing visuals...")
        
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        
        scene_changes = []
        prev_frame = None
        frame_count = 0
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Sample every N frames for efficiency
            if frame_count % int(fps) == 0:
                # Convert to grayscale
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                
                if prev_frame is not None:
                    # Calculate frame difference
                    diff = cv2.absdiff(gray, prev_frame)
                    score = np.mean(diff) / 255.0
                    scene_changes.append(score)
                else:
                    scene_changes.append(0)
                
                prev_frame = gray
            
            frame_count += 1
        
        cap.release()
        
        # Smooth and normalize
        visual_scores = np.array(scene_changes)
        if len(visual_scores) > 0 and visual_scores.max() > 0:
            visual_scores = visual_scores / visual_scores.max()
        
        return visual_scores
    
    def _analyze_speech(self, video_path: str) -> np.ndarray:
        """Transcribe and analyze speech for keywords/sentiment"""
        print("🗣️ Analyzing speech...")
        
        try:
            import whisper
        except ImportError:
            print("⚠️ Whisper not installed, skipping speech analysis")
            return np.zeros(1)
        
        # Load whisper model
        model = whisper.load_model("base")
        
        # Transcribe
        result = model.transcribe(video_path, verbose=False)
        
        # Create per-second sentiment scores
        duration = result.get("duration", 0)
        scores = np.zeros(int(duration) + 1)
        
        # Analyze segments
        for segment in result.get("segments", []):
            start = int(segment["start"])
            end = int(segment["end"])
            text = segment["text"].lower()
            
            # Simple keyword-based scoring
            viral_keywords = [
                "omg", "wow", "amazing", "incredible", "insane", 
                "crazy", "best", "perfect", "love", "hate",
                "never", "always", "everyone", "nobody", "secret",
                "truth", "exposed", "shocking", "surprising"
            ]
            
            score = 0
            for keyword in viral_keywords:
                if keyword in text:
                    score += 0.1
            
            score = min(score, 1.0)
            
            # Apply to time range
            for i in range(start, min(end + 1, len(scores))):
                scores[i] = max(scores[i], score)
        
        return scores
    
    def _calculate_viral_scores(self, audio: np.ndarray, visual: np.ndarray,
                                 speech: np.ndarray, min_duration: int,
                                 max_duration: int) -> np.ndarray:
        """Calculate combined viral scores"""
        # Ensure all arrays are same length
        min_len = min(len(audio), len(visual), len(speech))
        audio = audio[:min_len]
        visual = visual[:min_len]
        speech = speech[:min_len] if len(speech) >= min_len else np.zeros(min_len)
        
        # Combined score
        weights = self.weights
        scores = (
            weights['audio_energy'] * audio +
            weights['visual_change'] * visual +
            weights['speech_sentiment'] * speech +
            weights['engagement_patterns'] * self._engagement_patterns(audio, visual) +
            weights['duration_optimal'] * self._duration_score(min_len, min_duration, max_duration)
        )
        
        # Smooth scores
        scores = self._smooth_scores(scores)
        
        return scores
    
    def _engagement_patterns(self, audio: np.ndarray, visual: np.ndarray) -> np.ndarray:
        """Detect engagement patterns (peaks followed by valleys)"""
        # Simple pattern: high audio + scene change = engagement
        return np.minimum(audio * 2, 1.0) * np.minimum(visual * 2, 1.0)
    
    def _duration_score(self, total_seconds: int, min_dur: int, max_dur: int) -> np.ndarray:
        """Score based on optimal platform-specific durations"""
        # TikTok optimal: 30-60s, YouTube Shorts: 45-60s
        optimal = 45
        scores = np.ones(total_seconds) * 0.5
        
        # Higher score near optimal duration
        for i in range(total_seconds):
            if min_dur <= optimal <= max_dur:
                scores[i] = 0.8
        
        return scores
    
    def _smooth_scores(self, scores: np.ndarray, window: int = 3) -> np.ndarray:
        """Apply smoothing to scores"""
        if len(scores) < window:
            return scores
        
        smoothed = np.convolve(scores, np.ones(window)/window, mode='same')
        return smoothed
    
    def _find_best_segments(self, scores: np.ndarray, min_duration: int,
                           max_duration: int, top_k: int) -> List[Dict]:
        """Find best clip segments based on scores"""
        clips = []
        used_ranges = []
        
        # Try different segment lengths
        for duration in range(min_duration, min(max_duration + 1, min_duration + 60), 5):
            for start in range(0, len(scores) - duration, 5):
                end = start + duration
                
                # Skip if overlaps with existing clip
                if any(s < end and e > start for s, e in used_ranges):
                    continue
                
                segment_score = np.mean(scores[start:end])
                
                clips.append({
                    'start': start,
                    'end': end,
                    'duration': duration,
                    'viral_score': float(segment_score),
                    'peak_score': float(np.max(scores[start:end]))
                })
        
        # Sort by viral score
        clips.sort(key=lambda x: x['viral_score'], reverse=True)
        
        # Select top_k non-overlapping clips
        selected = []
        for clip in clips:
            if len(selected) >= top_k:
                break
            
            # Check overlap
            overlaps = any(
                c['start'] < clip['end'] and c['end'] > clip['start']
                for c in selected
            )
            
            if not overlaps:
                selected.append(clip)
        
        return selected


if __name__ == "__main__":
    # Test
    analyzer = ViralAnalyzer()
    # clips = analyzer.analyze("test_video.mp4")
    # print(clips)