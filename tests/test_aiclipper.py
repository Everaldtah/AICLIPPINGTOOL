"""Tests for AI Video Clipper"""

import pytest
from pathlib import Path
from unittest.mock import patch, MagicMock

from aiclipper.downloader import VideoDownloader
from aiclipper.analyzer import ViralAnalyzer


class TestVideoDownloader:
    """Test video downloader"""
    
    def test_detect_platform_youtube(self):
        """Test YouTube URL detection"""
        downloader = VideoDownloader()
        
        urls = [
            "https://youtube.com/watch?v=abc123",
            "https://www.youtube.com/watch?v=abc123",
            "https://youtu.be/abc123"
        ]
        
        for url in urls:
            assert downloader._detect_platform(url) == "youtube"
    
    def test_detect_platform_twitch(self):
        """Test Twitch URL detection"""
        downloader = VideoDownloader()
        
        url = "https://twitch.tv/videos/123456"
        assert downloader._detect_platform(url) == "twitch"
    
    def test_detect_platform_tiktok(self):
        """Test TikTok URL detection"""
        downloader = VideoDownloader()
        
        url = "https://tiktok.com/@user/video/123456"
        assert downloader._detect_platform(url) == "tiktok"


class TestViralAnalyzer:
    """Test viral analyzer"""
    
    def test_calculate_scores(self):
        """Test score calculation"""
        analyzer = ViralAnalyzer()
        
        audio = [0.5, 0.8, 0.3, 0.9, 0.2]
        visual = [0.3, 0.6, 0.4, 0.8, 0.1]
        speech = [0.2, 0.4, 0.3, 0.7, 0.1]
        
        scores = analyzer._calculate_viral_scores(
            audio, visual, speech, 10, 60
        )
        
        assert len(scores) == 5
        assert all(0 <= s <= 1 for s in scores)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])