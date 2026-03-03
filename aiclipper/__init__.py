"""
AI Video Clipper - Automatically find viral moments and post to social media
"""

__version__ = "0.1.0"
__author__ = "Everald Labs"
__email__ = "everald@everaldlabs.com"

from .downloader import VideoDownloader
from .analyzer import ViralAnalyzer
from .clipper import VideoClipper
from .social.twitter import TwitterPoster
from .social.tiktok import TikTokPoster
from .social.youtube import YouTubePoster

__all__ = [
    'VideoDownloader',
    'ViralAnalyzer', 
    'VideoClipper',
    'TwitterPoster',
    'TikTokPoster',
    'YouTubePoster'
]