#!/bin/bash
# Serve the Ralph dashboard
cd "$(dirname "$0")/.."
echo "Starting dashboard server at http://localhost:8765/scripts/ralph/dashboard.html"
echo "Press Ctrl+C to stop"
python3 -m http.server 8765
