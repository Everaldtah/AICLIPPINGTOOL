"""Video clipping and processing"""

import cv2
import numpy as np
from pathlib import Path
from typing import List, Dict, Optional, Tuple
from moviepy.editor import VideoFileClip, concatenate_videoclips
from moviepy.video.fx.all import resize, fadein, fadeout


class VideoClipper:
    """Clip and process video segments"""
    
    def __init__(self, output_dir: str = "./clips"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
    
    def create_clip(self, video_path: str, start: int, end: int,
                   output_name: Optional[str] = None,
                   add_subtitles: bool = False,
                   platform: str = "tiktok") -> str:
        """
        Create a video clip from time range
        
        Args:
            video_path: Source video path
            start: Start time in seconds
            end: End time in seconds
            output_name: Output filename (auto-generated if None)
            add_subtitles: Whether to add auto-generated subtitles
            platform: Target platform for formatting
            
        Returns:
            Path to created clip
        """
        video = VideoFileClip(video_path)
        
        # Extract segment
        clip = video.subclip(start, end)
        
        # Apply platform-specific formatting
        clip = self._format_for_platform(clip, platform)
        
        # Add fade in/out
        clip = clip.fx(fadein, 0.5).fx(fadeout, 0.5)
        
        # Generate output path
        if output_name is None:
            video_name = Path(video_path).stem
            output_name = f"{video_name}_clip_{start}_{end}.mp4"
        
        output_path = self.output_dir / output_name
        
        # Add subtitles if requested
        if add_subtitles:
            clip = self._add_subtitles(clip, video_path, start, end)
        
        # Write output
        clip.write_videofile(
            str(output_path),
            codec='libx264',
            audio_codec='aac',
            temp_audiofile='temp-audio.m4a',
            remove_temp=True,
            fps=30
        )
        
        video.close()
        clip.close()
        
        return str(output_path)
    
    def create_clips(self, video_path: str, clips_info: List[Dict],
                    add_subtitles: bool = False,
                    platform: str = "tiktok") -> List[str]:
        """
        Create multiple clips from analysis results
        
        Args:
            video_path: Source video
            clips_info: List of clip info from ViralAnalyzer
            add_subtitles: Add subtitles
            platform: Target platform
            
        Returns:
            List of created clip paths
        """
        created_clips = []
        
        for i, clip_info in enumerate(clips_info):
            output_name = f"clip_{i+1}_score{clip_info['viral_score']:.2f}.mp4"
            
            try:
                clip_path = self.create_clip(
                    video_path,
                    clip_info['start'],
                    clip_info['end'],
                    output_name,
                    add_subtitles,
                    platform
                )
                created_clips.append({
                    'path': clip_path,
                    'info': clip_info
                })
                print(f"✅ Created clip {i+1}: {clip_path}")
            except Exception as e:
                print(f"❌ Failed to create clip {i+1}: {e}")
        
        return created_clips
    
    def _format_for_platform(self, clip: VideoFileClip, platform: str) -> VideoFileClip:
        """Format video for specific platform"""
        formats = {
            "tiktok": {"size": (1080, 1920), "aspect": 9/16},  # Vertical
            "youtube_shorts": {"size": (1080, 1920), "aspect": 9/16},
            "instagram_reels": {"size": (1080, 1920), "aspect": 9/16},
            "twitter": {"size": (1280, 720), "aspect": 16/9},
            "youtube": {"size": (1920, 1080), "aspect": 16/9},
        }
        
        if platform not in formats:
            return clip
        
        target = formats[platform]
        current_aspect = clip.w / clip.h
        target_aspect = target["aspect"]
        
        if abs(current_aspect - target_aspect) > 0.1:
            # Need to crop or pad
            if current_aspect > target_aspect:
                # Crop width
                new_width = int(clip.h * target_aspect)
                x_center = clip.w // 2
                clip = clip.crop(
                    x1=x_center - new_width//2,
                    y1=0,
                    x2=x_center + new_width//2,
                    y2=clip.h
                )
            else:
                # Crop height or add black bars
                new_height = int(clip.w / target_aspect)
                if new_height <= clip.h:
                    y_center = clip.h // 2
                    clip = clip.crop(
                        x1=0,
                        y1=y_center - new_height//2,
                        x2=clip.w,
                        y2=y_center + new_height//2
                    )
        
        # Resize to target
        clip = clip.resize(target["size"])
        
        return clip
    
    def _add_subtitles(self, clip: VideoFileClip, video_path: str,
                      start_time: int, end_time: int) -> VideoFileClip:
        """Add auto-generated subtitles to clip"""
        try:
            import whisper
        except ImportError:
            print("⚠️ Whisper not available, skipping subtitles")
            return clip
        
        # Transcribe segment
        model = whisper.load_model("base")
        
        # Extract audio segment
        audio = clip.audio
        audio_path = "/tmp/temp_audio.wav"
        audio.write_audiofile(audio_path, fps=16000, nbytes=2, codec='pcm_s16le')
        
        result = model.transcribe(audio_path)
        
        # Create subtitle clips
        from moviepy.editor import TextClip, CompositeVideoClip
        
        subtitles = []
        for segment in result["segments"]:
            text = segment["text"].strip()
            seg_start = segment["start"]
            seg_end = segment["end"]
            
            txt_clip = TextClip(
                text,
                fontsize=48,
                color='white',
                font='Arial-Bold',
                stroke_color='black',
                stroke_width=2
            )
            txt_clip = txt_clip.set_position(('center', 'bottom')).set_start(seg_start).set_duration(seg_end - seg_start)
            subtitles.append(txt_clip)
        
        # Composite
        if subtitles:
            clip = CompositeVideoClip([clip] + subtitles)
        
        # Cleanup
        import os
        os.remove(audio_path)
        
        return clip
    
    def add_watermark(self, clip_path: str, watermark_text: str,
                     position: str = "bottom-right") -> str:
        """Add watermark to video"""
        clip = VideoFileClip(clip_path)
        
        from moviepy.editor import TextClip, CompositeVideoClip
        
        # Create watermark
        watermark = TextClip(
            watermark_text,
            fontsize=24,
            color='white',
            font='Arial',
            stroke_color='black',
            stroke_width=1
        )
        
        # Set position
        positions = {
            "top-left": (10, 10),
            "top-right": ("right", 10),
            "bottom-left": (10, "bottom"),
            "bottom-right": ("right", "bottom")
        }
        
        watermark = watermark.set_position(positions.get(position, ("right", "bottom")))
        watermark = watermark.set_duration(clip.duration)
        
        # Composite
        final = CompositeVideoClip([clip, watermark])
        
        # Save
        output_path = str(Path(clip_path).with_suffix('')) + "_watermarked.mp4"
        final.write_videofile(output_path, codec='libx264', audio_codec='aac')
        
        clip.close()
        final.close()
        
        return output_path


if __name__ == "__main__":
    # Test
    clipper = VideoClipper()
    # path = clipper.create_clip("video.mp4", 30, 60, platform="tiktok")