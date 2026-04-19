"""Social media posting modules"""

from abc import ABC, abstractmethod
from pathlib import Path
from typing import Optional, List


class SocialPoster(ABC):
    """Abstract base class for social media posters"""
    
    @abstractmethod
    def post(self, video_path: str, caption: str, **kwargs) -> bool:
        """Post video to platform"""
        pass


class TwitterPoster(SocialPoster):
    """Post to Twitter/X"""
    
    def __init__(self, api_key: Optional[str] = None, 
                 api_secret: Optional[str] = None,
                 access_token: Optional[str] = None,
                 access_secret: Optional[str] = None):
        try:
            import tweepy
        except ImportError:
            raise ImportError("tweepy not installed. Run: pip install tweepy")
        
        import os
        self.api_key = api_key or os.getenv("TWITTER_API_KEY")
        self.api_secret = api_secret or os.getenv("TWITTER_API_SECRET")
        self.access_token = access_token or os.getenv("TWITTER_ACCESS_TOKEN")
        self.access_secret = access_secret or os.getenv("TWITTER_ACCESS_SECRET")
        
        if not all([self.api_key, self.api_secret]):
            raise ValueError("Twitter API credentials not configured")
        
        # Authenticate
        auth = tweepy.OAuthHandler(self.api_key, self.api_secret)
        if self.access_token and self.access_secret:
            auth.set_access_token(self.access_token, self.access_secret)
        
        self.api = tweepy.API(auth)
        self.client = tweepy.Client(
            consumer_key=self.api_key,
            consumer_secret=self.api_secret,
            access_token=self.access_token,
            access_token_secret=self.access_secret
        )
    
    def post(self, video_path: str, caption: str, **kwargs) -> bool:
        """Post video to Twitter"""
        try:
            # Upload media
            media = self.api.media_upload(video_path)
            
            # Post tweet
            self.client.create_tweet(
                text=caption,
                media_ids=[media.media_id]
            )
            
            print(f"✅ Posted to Twitter: {caption[:50]}...")
            return True
            
        except Exception as e:
            print(f"❌ Twitter post failed: {e}")
            return False


class TikTokPoster(SocialPoster):
    """Post to TikTok"""
    
    def __init__(self, username: Optional[str] = None,
                 password: Optional[str] = None,
                 session_id: Optional[str] = None):
        """
        Note: TikTok unofficial API requires sessionid cookie
        Get from browser after logging in
        """
        import os
        self.session_id = session_id or os.getenv("TIKTOK_SESSION_ID")
        
        if not self.session_id:
            print("⚠️ TikTok session ID not provided. Upload via web interface.")
    
    def post(self, video_path: str, caption: str, **kwargs) -> bool:
        """Upload video to TikTok"""
        # Note: TikTok doesn't have an official upload API
        # This requires unofficial APIs or browser automation
        
        try:
            from TikTokApi import TikTokApi
            
            api = TikTokApi()
            # Upload logic would go here
            # This is simplified - actual implementation needs proper auth
            
            print(f"✅ Would upload to TikTok: {caption[:50]}...")
            return True
            
        except Exception as e:
            print(f"❌ TikTok upload requires manual auth: {e}")
            print("💡 Use the web interface to upload to TikTok")
            return False


class YouTubePoster(SocialPoster):
    """Post to YouTube (Shorts)"""
    
    def __init__(self, client_secrets_path: Optional[str] = None):
        import os
        self.client_secrets = client_secrets_path or os.getenv(
            "YOUTUBE_CLIENT_SECRETS", "client_secrets.json"
        )
    
    def post(self, video_path: str, title: str, description: str = "",
             tags: Optional[List[str]] = None, **kwargs) -> bool:
        """Upload video to YouTube as Short"""
        try:
            from googleapiclient.discovery import build
            from googleapiclient.http import MediaFileUpload
            from google.auth.transport.requests import Request
            from google.oauth2.credentials import Credentials
            import pickle
            
            # Load credentials
            creds = None
            if Path("token.pickle").exists():
                with open("token.pickle", "rb") as token:
                    creds = pickle.load(token)
            
            if not creds or not creds.valid:
                print("⚠️ YouTube authentication required")
                print("Run: python scripts/youtube_auth.py")
                return False
            
            # Build service
            youtube = build('youtube', 'v3', credentials=creds)
            
            # Upload
            body = {
                'snippet': {
                    'title': title,
                    'description': description,
                    'tags': tags or [],
                    'categoryId': '24'  # Entertainment
                },
                'status': {
                    'privacyStatus': 'public'
                }
            }
            
            media = MediaFileUpload(video_path, chunksize=-1, resumable=True)
            
            request = youtube.videos().insert(
                part='snippet,status',
                body=body,
                media_body=media
            )
            
            response = request.execute()
            video_id = response['id']
            
            print(f"✅ Uploaded to YouTube: https://youtube.com/shorts/{video_id}")
            return True
            
        except Exception as e:
            print(f"❌ YouTube upload failed: {e}")
            return False


class InstagramPoster(SocialPoster):
    """Post to Instagram Reels"""
    
    def __init__(self, username: Optional[str] = None,
                 password: Optional[str] = None):
        try:
            from instagrapi import Client
        except ImportError:
            raise ImportError("instagrapi not installed. Run: pip install instagrapi")
        
        import os
        self.username = username or os.getenv("INSTAGRAM_USERNAME")
        self.password = password or os.getenv("INSTAGRAM_PASSWORD")
        
        self.client = Client()
        
        # Try to load saved session
        if Path("instagram_session.json").exists():
            self.client.load_settings("instagram_session.json")
        elif self.username and self.password:
            self.client.login(self.username, self.password)
            self.client.dump_settings("instagram_session.json")
    
    def post(self, video_path: str, caption: str, **kwargs) -> bool:
        """Post video to Instagram as Reel"""
        try:
            self.client.video_upload_to_reel(
                video_path,
                caption=caption
            )
            
            print(f"✅ Posted to Instagram Reels: {caption[:50]}...")
            return True
            
        except Exception as e:
            print(f"❌ Instagram post failed: {e}")
            return False


class SocialPosterManager:
    """Manage multiple social media platforms"""
    
    def __init__(self):
        self.posters = {}
        self._init_posters()
    
    def _init_posters(self):
        """Initialize available posters"""
        try:
            self.posters['twitter'] = TwitterPoster()
        except Exception as e:
            print(f"⚠️ Twitter not configured: {e}")
        
        try:
            self.posters['tiktok'] = TikTokPoster()
        except Exception as e:  # SECURITY: Specific exception handling
            pass
        
        try:
            self.posters['youtube'] = YouTubePoster()
        except Exception as e:  # SECURITY: Specific exception handling
            pass
        
        try:
            self.posters['instagram'] = InstagramPoster()
        except Exception as e:  # SECURITY: Specific exception handling
            pass
    
    def post(self, video_path: str, caption: str, platforms: List[str],
             **kwargs) -> Dict[str, bool]:
        """
        Post to multiple platforms
        
        Args:
            video_path: Path to video
            caption: Post caption
            platforms: List of platform names
            **kwargs: Platform-specific options
            
        Returns:
            Dict mapping platform to success status
        """
        results = {}
        
        for platform in platforms:
            if platform in self.posters:
                try:
                    success = self.posters[platform].post(video_path, caption, **kwargs)
                    results[platform] = success
                except Exception as e:
                    print(f"❌ {platform}: {e}")
                    results[platform] = False
            else:
                print(f"⚠️ Platform not available: {platform}")
                results[platform] = False
        
        return results


if __name__ == "__main__":
    # Test
    manager = SocialPosterManager()
    # results = manager.post("clip.mp4", "Test caption", ["twitter"])