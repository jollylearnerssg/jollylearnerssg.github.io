#!/bin/bash
# Double-click this file to open Jolly Learners with the "Edit page" button.
# It runs a tiny server on this computer only (no internet needed).
cd "$(dirname "$0")"

# Start the editor server in the background. If it's already running,
# this copy just exits quietly and the existing one keeps working.
nohup node "edit-server.js" 8140 >/dev/null 2>&1 &

sleep 1
open "http://localhost:8140/index.html"
