#!/usr/bin/env python3
"""CLI interface for AI Video Clipper"""

import click
import os
from pathlib import Path
from rich.console import Console
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, TextColumn

from aiclipper.downloader import VideoDownloader
from aiclipper.analyzer import ViralAnalyzer
from aiclipper.clipper import VideoClipper
from aiclipper.social import SocialPosterManager

console = Console()

@click.group()
@click.version_option(version="0.1.0", prog_name="aiclipper")
def cli():
    """🎬 AI Video Clipper - Find viral moments and post to social media"""
    pass

@cli.command()
@click.argument('url')
@click.option('--platform', '-p', help='Platform (youtube/twitch/tiktok/instagram)')
@click.option('--quality', '-q', default='best', help='Video quality')
@click.option('--analyze', '-a', is_flag=True, help='Analyze after download')
def download(url, platform, quality, analyze):
    """Download video from URL"""
    try:
        downloader = VideoDownloader()
        
        with console.status("[bold green]Downloading video..."):
            info = downloader.get_video_info(url)
            console.print(f"[cyan]Title:[/cyan] {info.get('title')}")
            console.print(f"[cyan]Duration:[/cyan] {info.get('duration')}s")
            
            video_path = downloader.download(url, platform, quality)
        
        console.print(f"[green]✅ Downloaded to:[/green] {video_path}")
        
        if analyze:
            console.print("\n[yellow]Use 'aiclipper analyze' command next[/yellow]")
        
    except Exception as e:
        console.print(f"[red]❌ Error: {e}[/red]")

@cli.command()
@click.argument('video_path', type=click.Path(exists=True))
@click.option('--min-duration', '-min', default=15, help='Minimum clip duration (seconds)')
@click.option('--max-duration', '-max', default=180, help='Maximum clip duration (seconds)')
@click.option('--top-k', '-k', default=5, help='Number of clips to generate')
@click.option('--create-clips', '-c', is_flag=True, help='Create video clips')
@click.option('--platform', default='tiktok', help='Target platform format')
def analyze(video_path, min_duration, max_duration, top_k, create_clips, platform):
    """Analyze video for viral moments"""
    try:
        analyzer = ViralAnalyzer()
        
        with Progress(SpinnerColumn(), TextColumn("[progress.description]{task.description}")) as progress:
            task = progress.add_task("Analyzing video for viral moments...", total=None)
            
            clips = analyzer.analyze(
                video_path,
                min_duration=min_duration,
                max_duration=max_duration,
                top_k=top_k
            )
            
            progress.update(task, completed=True)
        
        if not clips:
            console.print("[yellow]No viral clips found.[/yellow]")
            return
        
        # Display results
        console.print(f"\n[bold cyan]🎯 Found {len(clips)} viral clips:[/bold cyan]\n")
        
        table = Table(show_header=True, header_style="bold magenta")
        table.add_column("#", justify="right")
        table.add_column("Start", justify="center")
        table.add_column("End", justify="center")
        table.add_column("Duration", justify="center")
        table.add_column("Viral Score", justify="right")
        table.add_column("Peak Score", justify="right")
        
        for i, clip in enumerate(clips, 1):
            table.add_row(
                str(i),
                f"{clip['start']}s",
                f"{clip['end']}s",
                f"{clip['duration']}s",
                f"{clip['viral_score']:.2f}",
                f"{clip['peak_score']:.2f}"
            )
        
        console.print(table)
        
        # Create clips
        if create_clips:
            console.print(f"\n[bold green]Creating clips for {platform}...[/bold green]")
            
            clipper = VideoClipper()
            created = clipper.create_clips(video_path, clips, platform=platform)
            
            console.print(f"\n[green]✅ Created {len(created)} clips:[/green]")
            for clip in created:
                console.print(f"  📹 {clip['path']}")
        
    except Exception as e:
        console.print(f"[red]❌ Error: {e}[/red]")

@cli.command()
@click.argument('video_path', type=click.Path(exists=True))
@click.option('--start', '-s', required=True, type=int, help='Start time (seconds)')
@click.option('--end', '-e', required=True, type=int, help='End time (seconds)')
@click.option('--platform', '-p', default='tiktok', help='Target platform')
@click.option('--subtitles', is_flag=True, help='Add subtitles')
@click.option('--output', '-o', help='Output filename')
def clip(video_path, start, end, platform, subtitles, output):
    """Create a video clip from time range"""
    try:
        clipper = VideoClipper()
        
        with console.status("[bold green]Creating clip..."):
            clip_path = clipper.create_clip(
                video_path,
                start,
                end,
                output_name=output,
                add_subtitles=subtitles,
                platform=platform
            )
        
        console.print(f"[green]✅ Clip created:[/green] {clip_path}")
        
    except Exception as e:
        console.print(f"[red]❌ Error: {e}[/red]")

@cli.command()
@click.argument('clip_path', type=click.Path(exists=True))
@click.option('--caption', '-c', required=True, help='Post caption')
@click.option('--platforms', '-p', required=True, help='Platforms (comma-separated: twitter,tiktok,youtube,instagram)')
def post(clip_path, caption, platforms):
    """Post clip to social media"""
    try:
        platform_list = [p.strip() for p in platforms.split(',')]
        
        poster = SocialPosterManager()
        
        with console.status("[bold green]Posting to social media..."):
            results = poster.post(clip_path, caption, platform_list)
        
        console.print(f"\n[bold cyan]📱 Posting Results:[/bold cyan]\n")
        
        for platform, success in results.items():
            status = "[green]✅ Success[/green]" if success else "[red]❌ Failed[/red]"
            console.print(f"  {platform.capitalize()}: {status}")
        
    except Exception as e:
        console.print(f"[red]❌ Error: {e}[/red]")

@cli.command()
@click.argument('url')
@click.option('--platforms', '-p', help='Auto-post platforms (comma-separated)')
@click.option('--caption', '-c', help='Post caption')
@click.option('--min-duration', default=15)
@click.option('--max-duration', default=180)
def pipeline(url, platforms, caption, min_duration, max_duration):
    """Full pipeline: download → analyze → clip → post"""
    try:
        with console.status("[bold green]Running full pipeline..."):
            # Download
            console.print("[dim]Step 1: Downloading video...[/dim]")
            downloader = VideoDownloader()
            video_path = downloader.download(url)
            
            # Analyze
            console.print("[dim]Step 2: Analyzing for viral moments...[/dim]")
            analyzer = ViralAnalyzer()
            clips = analyzer.analyze(video_path, min_duration, max_duration, top_k=3)
            
            if not clips:
                console.print("[yellow]No viral clips found.[/yellow]")
                return
            
            # Create clips
            console.print("[dim]Step 3: Creating clips...[/dim]")
            clipper = VideoClipper()
            created_clips = clipper.create_clips(video_path, clips)
            
            # Post
            if platforms and created_clips:
                console.print("[dim]Step 4: Posting to social media...[/dim]")
                platform_list = [p.strip() for p in platforms.split(',')]
                poster = SocialPosterManager()
                
                for clip in created_clips:
                    poster.post(clip['path'], caption, platform_list)
        
        console.print(f"\n[green]✅ Pipeline complete![/green]")
        console.print(f"[cyan]Created {len(created_clips)} clips[/cyan]")
        
    except Exception as e:
        console.print(f"[red]❌ Error: {e}[/red]")

@cli.command()
def web():
    """Launch web interface"""
    console.print("[bold green]🌐 Starting web interface...[/bold green]")
    console.print("[cyan]Open http://localhost:5000 in your browser[/cyan]")
    
    import subprocess
    subprocess.run(["python", "app.py"])

@cli.command()
def clips():
    """List all generated clips"""
    clips_dir = Path("./clips")
    
    if not clips_dir.exists():
        console.print("[yellow]No clips directory found.[/yellow]")
        return
    
    clip_files = list(clips_dir.glob("*.mp4"))
    
    if not clip_files:
        console.print("[yellow]No clips found.[/yellow]")
        return
    
    table = Table(show_header=True, header_style="bold magenta")
    table.add_column("Name")
    table.add_column("Size", justify="right")
    table.add_column("Created")
    
    for clip in sorted(clip_files, key=lambda x: x.stat().st_mtime, reverse=True):
        size_mb = clip.stat().st_size / (1024 * 1024)
        created = clip.stat().st_mtime
        from datetime import datetime
        created_str = datetime.fromtimestamp(created).strftime("%Y-%m-%d %H:%M")
        
        table.add_row(clip.name, f"{size_mb:.1f} MB", created_str)
    
    console.print(table)

def main():
    """Entry point"""
    cli()

if __name__ == "__main__":
    main()