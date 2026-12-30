#!/bin/bash
while true; do
  npx --yes localtunnel --port 3000 --subdomain profilarenasi-hakansng1 >> /d/ProfilArenasi/lt_persistent.log 2>&1
  echo "--- tunnel dropped, restarting in 2s ---" >> /d/ProfilArenasi/lt_persistent.log
  sleep 2
done
