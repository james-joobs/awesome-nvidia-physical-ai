#!/bin/bash
set -eu
python -u prepare.py avenue
for method in mf fm; do
  python -u train.py avenue --steps 3600 --method "$method" > "$method.log"
done
python -u evaluate.py >eval.log
if [ -d hq ]; then python -u detail.py >detail.log; fi
