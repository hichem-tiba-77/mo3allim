#!/usr/bin/env bash
# Hits every API route once. Usage: bash scripts/smoke.sh [base_url]
B=${1:-http://127.0.0.1:8000/api}
J='-H Content-Type:application/json -H Accept:application/json'
hr(){ echo; echo "=== $1"; }
tok(){ curl -s $J -X POST $B/login -d "{\"email\":\"$1\",\"password\":\"password\"}" | python -c "import sys,json;print(json.load(sys.stdin)['token'])"; }

hr "GET /courses?track=DevOps"; curl -s $J "$B/courses?track=DevOps" | python -c "import sys,json;[print(c['id'],c['title'],c['price']) for c in json.load(sys.stdin)]"
hr "GET /catalog"; curl -s $J $B/catalog | head -c 300; echo
hr "POST /register"; curl -s $J -X POST $B/register -d "{\"name\":\"T\",\"email\":\"t$RANDOM@x.dz\",\"password\":\"secret1\",\"role\":\"student\"}" | head -c 120; echo
S=$(tok student@demo.dz); T=$(tok teacher@demo.dz); echo "tokens ok: ${S:0:6} ${T:0:6}"
SA="-H Authorization:Bearer\ $S"
s(){ curl -s $J -H "Authorization: Bearer $S" "$@"; }
t(){ curl -s $J -H "Authorization: Bearer $T" "$@"; }
hr "GET /me"; s $B/me | head -c 120; echo
hr "GET /courses/3 (locked?)"; s $B/courses/3 | python -c "import sys,json;d=json.load(sys.stdin);print('owned',d['owned'],[ (x['title'],x['locked']) for x in d['sections']])"
hr "POST /courses/3/purchase"; s -X POST $B/courses/3/purchase; echo
VOL=$(s $B/courses/3 | python -c "import sys,json;print([x['id'] for x in json.load(sys.stdin)['sections'] if x['title'].startswith('Volumes')][0])")
QID=$(s $B/courses/3 | python -c "import sys,json;print(json.load(sys.stdin)['questions'][1]['id'])")
hr "AI tutor (section $VOL)"; s -X POST $B/ai/chat -d "{\"mode\":\"tutor\",\"section_id\":$VOL,\"message\":\"chno howa volume w 3lach nesta3mlouh?\"}"; echo
hr "AI guide"; s -X POST $B/ai/chat -d '{"mode":"guide","message":"rani L2, nheb nebda DevOps, wach n9ra?"}'; echo
hr "AI explain"; s -X POST $B/ai/chat -d '{"mode":"explain","message":"docker: Error response from daemon: driver failed programming external connectivity on endpoint web: Bind for 0.0.0.0:8080 failed: port is already allocated."}'; echo
hr "AI roadmap"; s -X POST $B/ai/chat -d '{"mode":"roadmap","context":{"level":"L2","knows":"a bit of C and HTML","goal":"DevOps","hours_per_week":8,"language":"darija_latin"}}' | head -c 1500; echo
hr "AI grader QCM wrong attempt 1 (question $QID)"; s -X POST $B/ai/chat -d "{\"mode\":\"grader\",\"question_id\":$QID,\"context\":{\"student_index\":0,\"attempt\":1}}"; echo
hr "AI grader code"; s -X POST $B/ai/chat -d '{"mode":"grader","context":{"kind":"code","exercise":"Run nginx in the background and make it reachable on http://localhost:8080","attempt":1},"message":"docker run nginx -p 80:8080"}'; echo
hr "AI quiz (course 1)"; s -X POST $B/ai/chat -d '{"mode":"quiz","course_id":1,"context":{"count":2}}' | head -c 800; echo
hr "Teacher generate QCM (course 3)"; t -X POST $B/teacher/courses/3/quiz/generate -d '{"count":2}' | head -c 800; echo
hr "Teacher save QCM"; t -X POST $B/teacher/courses/3/quiz -d '{"questions":[{"question":"Which flag mounts a volume?","options":["-p","-v","-d","-it"],"correct_index":1,"explanation":"-v = volume"}]}' | head -c 200; echo
hr "Teacher stats"; t $B/teacher/stats | head -c 600; echo
hr "Student on teacher route (expect 403)"; s -o /dev/null -w "%{http_code}\n" -X POST $B/teacher/courses/3/quiz/generate
hr "POST /logout"; s -X POST $B/logout; echo
