#!/usr/bin/env bash
# Hits the AI routes of backend-0usama once. Usage: bash scripts/smoke.sh [base_url]
B=${1:-http://127.0.0.1:8000/api}
J='-H Content-Type:application/json -H Accept:application/json'
hr(){ echo; echo "=== $1"; }
tok(){ curl -s $J -X POST $B/login -d "{\"email\":\"$1\",\"password\":\"password\"}" | python -c "import sys,json;print(json.load(sys.stdin)['token'])"; }
S=$(tok student@demo.dz); T=$(tok teacher@demo.dz); echo "tokens: ${S:0:4} ${T:0:4}"
s(){ curl -s $J -H "Authorization: Bearer $S" "$@"; }
t(){ curl -s $J -H "Authorization: Bearer $T" "$@"; }
DOCKER=$(curl -s $J $B/courses | python -c "import sys,json;print([c['id'] for c in json.load(sys.stdin)['courses'] if c['title'].startswith('Docker')][0])")
VOL=$(curl -s $J $B/courses/$DOCKER/videos | python -c "import sys,json;print([v['id'] for v in json.load(sys.stdin)['videos'] if 'Volumes' in v['title']][0])")
QID=$(curl -s $J $B/courses/$DOCKER/quiz | python -c "import sys,json;print(json.load(sys.stdin)['questions'][1]['id'])")
echo "docker=$DOCKER volumes_video=$VOL question=$QID"
hr "catalog"; curl -s $J $B/catalog | head -c 200; echo
hr "onboarding (friend route)"; s -X POST $B/onboarding -d '{"skills_have":["C","HTML"],"learning_goals":["DevOps"],"experience_level":"student","current_role":"L2 informatique","weekly_hours":8}' | head -c 120; echo
hr "AI roadmap (from profile)"; s -X POST $B/ai/chat -d '{"mode":"roadmap"}' | python -c "import sys,json;d=json.load(sys.stdin);print(d.get('error') or [ (x['title'],x['course_ids']) for x in d['data']['steps']])"
hr "GET ai/roadmap"; s $B/ai/roadmap | head -c 100; echo
hr "AI tutor"; s -X POST $B/ai/chat -d "{\"mode\":\"tutor\",\"video_id\":$VOL,\"message\":\"chno howa volume w 3lach nesta3mlouh?\"}" | head -c 400; echo
hr "AI grader QCM wrong"; s -X POST $B/ai/chat -d "{\"mode\":\"grader\",\"question_id\":$QID,\"context\":{\"student_index\":0,\"attempt\":1}}"; echo
hr "AI grader code"; s -X POST $B/ai/chat -d "{\"mode\":\"grader\",\"course_id\":$DOCKER,\"context\":{\"kind\":\"code\",\"attempt\":1},\"message\":\"FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD node server.js\"}" | head -c 300; echo
hr "AI explain"; s -X POST $B/ai/chat -d '{"mode":"explain","message":"Bind for 0.0.0.0:8080 failed: port is already allocated"}' | head -c 300; echo
hr "AI guide"; s -X POST $B/ai/chat -d '{"mode":"guide","message":"wach n9ra bach nwalli DevOps?"}' | head -c 300; echo
hr "Teacher generate QCM"; t -X POST $B/teacher/courses/$DOCKER/quiz/generate -d '{"count":2}' | head -c 300; echo
hr "Teacher save QCM"; t -X POST $B/teacher/courses/$DOCKER/quiz -d '{"questions":[{"question":"Which flag mounts a volume?","options":["-p","-v","-d","-it"],"correct_index":1,"explanation":"-v = volume"}]}' | head -c 80; echo
hr "Teacher stats"; t $B/teacher/stats | head -c 400; echo
hr "student on teacher route (expect 403)"; s -o /dev/null -w "%{http_code}\n" $B/teacher/stats
