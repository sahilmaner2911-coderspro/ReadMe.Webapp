import requests
import json

files = {'file': open('c:\\ANTIGRAVITY\\ReadMe\\sample_doc.md', 'rb')}
r = requests.post('http://localhost:8000/upload', files=files)
print("Upload response:", r.text)

query = {"query": "What is the execution module built in?"}
headers = {'Content-type': 'application/json'}
r2 = requests.post('http://localhost:8000/query', data=json.dumps(query), headers=headers)
print("Query response:", json.dumps(r2.json(), indent=2))
