"""Video downloader for multiple platforms"""

import os
import re
import subprocess
from pathlib import Path
from typing import Optional, Dict
from urllib.parse import urlparse


class VideoDownloader:
    """Download videos from YouTube, Twitch, TikTok, etc."""
    
    def __init__(self, output_dir: str = "./downloads"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
    
    def download(self, url: str, platform: Optional[str] = None, 
                 quality: str = "best", **options) -> str:
        """
        Download video from URL
        
        Args:
            url: Video URL
            platform: Platform name (auto-detected if None)
            quality: Video quality
            **options: Additional download options
            
        Returns:
            Path to downloaded file
        """
        if platform is None:
            platform = self._detect_platform(url)
        
        if platform == "youtube":
            return self._download_youtube(url, quality, **options)
        elif platform == "twitch":
            return self._download_twitch(url, quality, **options)
        elif platform == "tiktok":
            return self._download_tiktok(url, **options)
        elif platform == "instagram":
            return self._download_instagram(url, **options)
        else:
            raise ValueError(f"Unsupported platform: {platform}")
    
    def _detect_platform(self, url: str) -> str:
        """Auto-detect platform from URL"""
        domain = urlparse(url).netloc.lower()
        
        if "youtube.com" in domain or "youtu.be" in domain:
            return "youtube"
        elif "twitch.tv" in domain:
            return "twitch"
        elif "tiktok.com" in domain:
            return "tiktok"
        elif "instagram.com" in domain:
            return "instagram"
        else:
            raise ValueError(f"Cannot detect platform for URL: {url}")
    
    def _download_youtube(self, url: str, quality: str = "best", **options) -> str:
        """Download YouTube video using yt-dlp"""
        try:
            import yt_dlp
        except ImportError:
            raise ImportError("yt-dlp not installed. Run: pip install yt-dlp")
        
        ydl_opts = {
            'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
            'outtmpl': str(self.output_dir / '%(id)s.%(ext)s'),
            'merge_output_format': 'mp4',
            'noplaylist': True,
        }
        
        if quality == "best":
            ydl_opts['format'] = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best'
        elif quality == "worst":
            ydl_opts['format'] = 'worst[ext=mp4]'
        else:
            ydl_opts['format'] = f'best[height<={quality}][ext=mp4]'
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            
            # Ensure mp4 extension
            if not filename.endswith('.mp4'):
                filename = filename.rsplit('.', 1)[0] + '.mp4'
            
            return filename
    
    def _download_twitch(self, url: str, quality: str = "best", **options) -> str:
        """Download Twitch VOD/clip using streamlink"""
        try:
            import streamlink
        except ImportError:
            raise ImportError("streamlink not installed. Run: pip install streamlink")
        
        streams = streamlink.streams(url)
        
        if not streams:
            raise ValueError(f"No streams found for {url}")
        
        if quality in streams:
            stream = streams[quality]
        elif "best" in streams:
            stream = streams["best"]
        else:
            stream = list(streams.values())[0]
        
        # Extract video ID from URL
        video_id = self._extract_twitch_id(url)
        output_path = self.output_dir / f"twitch_{video_id}.mp4"
        
        # Download stream
        with open(output_path, 'wb') as f:
            for chunk in stream.iter_chunks(chunk_size=8192):
                f.write(chunk)
        
        return str(output_path)
    
    def _download_tiktok(self, url: str, **options) -> str:
        """Download TikTok video without watermark"""
        try:
            import yt_dlp
        except ImportError:
            raise ImportError("yt-dlp not installed")
        
        ydl_opts = {
            'format': 'best',
            'outtmpl': str(self.output_dir / 'tiktok_%(id)s.%(ext)s'),
            'merge_output_format': 'mp4',
            'cookiesfrombrowser': None,  # Optional: use browser cookies
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            return ydl.prepare_filename(info)
    
    def _download_instagram(self, url: str, **options) -> str:
        """Download Instagram Reel/Video"""
        try:
            import yt_dlp
        except ImportError:
            raise ImportError("yt-dlp not installed")
        
        ydl_opts = {
            'format': 'best',
            'outtmpl': str(self.output_dir / 'instagram_%(id)s.%(ext)s'),
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            return ydl.prepare_filename(info)
    
    def _extract_twitch_id(self, url: str) -> str:
        """Extract video/clip ID from Twitch URL"""
        patterns = [
            r'twitch\.tv/videos/(\d+)',
            r'twitch\.tv/[^/]+/clip/([^/?]+)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        
        return "unknown"
    
    def get_video_info(self, url: str) -> Dict:
        """Get video metadata without downloading"""
        try:
            import yt_dlp
        except ImportError:
            raise ImportError("yt-dlp not installed")
        
        ydl_opts = {'quiet': True}
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            return {
                'title': info.get('title'),
                'duration': info.get('duration'),
                'uploader': info.get('uploader'),
                'view_count': info.get('view_count'),
                'upload_date': info.get('upload_date'),
                'thumbnail': info.get('thumbnail'),
            }


if __name__ == "__main__":
    # Test download
    downloader = VideoDownloader()
    # Example usage
    # path = downloader.download("https://youtube.com/watch?v=...")
    # print(f"Downloaded: {path}")