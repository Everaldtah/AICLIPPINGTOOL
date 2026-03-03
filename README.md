# AI Video Clipper (aiclipper)

🎬 AI-powered video analysis and clipping tool that finds viral moments and auto-posts to social media.

![Python](https://img.shields.io/badge/python-3.9+-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Version](https://img.shields.io/badge/version-0.1.0-orange.svg)

## ✨ Features

- 📥 **Multi-Platform Download** - YouTube, Twitch, TikTok, Instagram Reels
- 🤖 **AI Viral Detection** - ML-powered analysis to find engaging moments
- ✂️ **Smart Clipping** - Automatically extract best segments
- 📱 **Auto-Posting** - Post to X/Twitter, TikTok, YouTube Shorts, Instagram
- 🎨 **Web UI** - Beautiful local web interface for management
- 🐳 **Docker Ready** - Containerized deployment
- 📊 **Analytics** - Track clip performance and engagement
- ⚡ **GPU Accelerated** - CUDA support for faster processing

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- FFmpeg installed
- CUDA (optional, for GPU acceleration)

### Installation

```bash
# Clone repository
git clone https://github.com/Everaldtah/AICLIPPINGTOOL.git
cd AICLIPPINGTOOL

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download AI models
python scripts/download_models.py

# Start the application
python app.py
```

### Docker Deployment

```bash
# Build and run with Docker
docker-compose up -d

# Access web UI at http://localhost:5000
```

## 📖 Usage

### Web Interface

Open your browser at `http://localhost:5000`

1. **Download Video** - Paste URL from YouTube, Twitch, TikTok
2. **AI Analysis** - System analyzes for viral moments
3. **Review Clips** - Preview suggested clips
4. **Auto-Post** - Schedule or post immediately

### CLI Usage

```bash
# Download and analyze video
aiclipper download "https://youtube.com/watch?v=..." --analyze

# Find viral clips
aiclipper clip video.mp4 --duration 60 --viral-threshold 0.8

# Post to social media
aiclipper post clip.mp4 --platforms twitter,tiktok,youtube

# Batch process
aiclipper batch urls.txt --auto-post
```

### API Usage

```python
from aiclipper import VideoProcessor, SocialPoster

# Process video
processor = VideoProcessor()
clips = processor.find_viral_clips("video.mp4", min_duration=30, max_duration=90)

# Post clip
poster = SocialPoster()
poster.post_to_twitter(clips[0], caption="Check this out! 🔥")
```

## 🛠️ Supported Platforms

### Video Sources
- ✅ **YouTube** - Videos, Shorts, Livestreams
- ✅ **Twitch** - VODs, Clips, Highlights
- ✅ **TikTok** - Videos (no watermark)
- ✅ **Instagram** - Reels, Posts
- ✅ **Local Files** - MP4, MOV, AVI, MKV

### Social Media Destinations
- ✅ **X/Twitter** - Posts with video
- ✅ **TikTok** - Upload with captions
- ✅ **YouTube Shorts** - Short-form content
- ✅ **Instagram** - Reels and Posts
- ✅ **Facebook** - Video posts
- ✅ **Reddit** - Cross-post to subreddits

## 🧠 AI Viral Detection

The AI analyzes multiple factors:

| Factor | Weight | Description |
|--------|--------|-------------|
| Audio Peaks | 25% | Volume spikes, laughter, reactions |
| Visual Changes | 25% | Scene cuts, motion, faces |
| Speech Analysis | 20% | Keywords, sentiment, energy |
| Engagement Predictors | 20% | Pattern matching with viral content |
| Length Optimization | 10% | Platform-specific ideal duration |

### Customization

```yaml
# config.yml
viral_detection:
  min_clip_duration: 15
  max_clip_duration: 180
  audio_sensitivity: 0.7
  visual_sensitivity: 0.6
  min_viral_score: 0.65

platforms:
  twitter:
    max_duration: 140
    ideal_duration: 60
  tiktok:
    max_duration: 180
    ideal_duration: 30
  youtube_shorts:
    max_duration: 60
    ideal_duration: 45
```

## ⚙️ Configuration

### Environment Variables

```bash
# API Keys
OPENAI_API_KEY=your_key_here
TWITTER_API_KEY=your_key
TWITTER_API_SECRET=your_secret
TIKTOK_API_KEY=your_key
YOUTUBE_API_KEY=your_key
INSTAGRAM_USERNAME=your_user
INSTAGRAM_PASSWORD=your_pass

# Processing
CUDA_VISIBLE_DEVICES=0
MAX_WORKERS=4
TEMP_DIR=/tmp/aiclipper
```

### Social Media Setup

#### Twitter/X
1. Create app at https://developer.twitter.com
2. Get API keys
3. Add to `.env` file

#### TikTok
1. Use TikTok-Api or unofficial API
2. Configure credentials

#### YouTube
1. Create OAuth credentials
2. Download `client_secrets.json`
3. Run auth flow

## 📁 Project Structure

```
AICLIPPINGTOOL/
├── app.py                 # Flask/FastAPI web server
├── cli.py                 # Command-line interface
├── config.py              # Configuration management
├── docker-compose.yml     # Docker orchestration
├── Dockerfile             # Container definition
├── requirements.txt       # Python dependencies
├── README.md             # This file
│
├── aiclipper/            # Main package
│   ├── __init__.py
│   ├── downloader.py     # Video downloaders
│   ├── analyzer.py       # AI viral analysis
│   ├── clipper.py        # Video clipping engine
│   ├── transcribe.py     # Speech-to-text
│   ├── social/           # Social media posters
│   │   ├── __init__.py
│   │   ├── twitter.py
│   │   ├── tiktok.py
│   │   ├── youtube.py
│   │   └── instagram.py
│   ├── models/           # AI models
│   │   ├── viral_detector.py
│   │   ├── audio_analyzer.py
│   │   └── visual_analyzer.py
│   └── utils.py          # Utilities
│
├── web/                  # Web interface
│   ├── static/
│   │   ├── css/
│   │   ├── js/
│   │   └── img/
│   └── templates/
│       ├── index.html
│       ├── dashboard.html
│       ├── clips.html
│       └── settings.html
│
├── scripts/              # Helper scripts
│   ├── download_models.py
│   └── setup.sh
│
└── tests/                # Test suite
    ├── test_downloader.py
    ├── test_analyzer.py
    └── test_clipper.py
```

## 🎮 Web Interface

### Dashboard
![Dashboard](docs/images/dashboard.png)

### Clip Editor
![Editor](docs/images/editor.png)

### Analytics
![Analytics](docs/images/analytics.png)

## 🔧 Advanced Usage

### Custom Viral Detection Model

```python
from aiclipper.models import ViralDetector

# Train custom model
detector = ViralDetector()
detector.train(
    viral_videos=['viral1.mp4', 'viral2.mp4'],
    non_viral_videos=['normal1.mp4', 'normal2.mp4'],
    epochs=50
)

# Save model
detector.save('my_viral_model.pkl')
```

### Batch Processing

```python
from aiclipper import BatchProcessor

processor = BatchProcessor(
    source='youtube_channel',
    platforms=['twitter', 'tiktok'],
    schedule='daily'
)

processor.run()
```

### Webhook Integration

```python
from aiclipper import WebhookServer

server = WebhookServer(port=8080)
server.on_new_clip(lambda clip: print(f"New clip: {clip.id}"))
server.start()
```

## 🐳 Docker Deployment

### Development

```bash
docker-compose -f docker-compose.dev.yml up
```

### Production

```bash
docker-compose up -d
docker-compose logs -f
```

### GPU Support

```bash
docker-compose -f docker-compose.gpu.yml up
```

## 📊 Performance

| Operation | CPU Time | GPU Time |
|-----------|----------|----------|
| 10min Video Download | 30s | 30s |
| Viral Analysis | 5min | 45s |
| Clip Generation | 2min | 20s |
| Social Post | 5s | 5s |

## 🧪 Testing

```bash
# Run tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=aiclipper --cov-report=html

# Specific test
pytest tests/test_analyzer.py -v
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## 🙏 Acknowledgments

- OpenAI for GPT models
- Whisper for transcription
- PyTorch for ML framework
- FFmpeg for video processing

## 📞 Support

- 🐛 [Report Issues](https://github.com/Everaldtah/AICLIPPINGTOOL/issues)
- 💡 [Request Features](https://github.com/Everaldtah/AICLIPPINGTOOL/discussions)

---

**Star ⭐ this repo if you find it helpful!**

Built with ❤️ by [Everald Labs](https://github.com/Everaldtah)