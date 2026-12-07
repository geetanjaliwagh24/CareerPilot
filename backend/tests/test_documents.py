from fastapi.testclient import TestClient

def test_upload_document(client: TestClient):
    # Register and login to get token
    client.post("/api/v1/auth/register", json={
        "email": "docstudent@college.edu",
        "password": "pass",
        "full_name": "Doc Student",
        "role": "student"
    })
    res = client.post("/api/v1/auth/login", data={
        "username": "docstudent@college.edu",
        "password": "pass"
    })
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Upload a document (simulate a file upload)
    files = {"file": ("resume.txt", b"This is a test resume content.", "text/plain")}
    data = {"document_type": "resume", "is_public": False}
    
    res = client.post("/api/v1/documents/upload", headers=headers, files=files, data=data)
    assert res.status_code == 201
    assert res.json()["original_filename"] == "resume.txt"
    assert res.json()["status"] == "uploaded"

    # Fetch document list
    res = client.get("/api/v1/documents/", headers=headers)
    assert res.status_code == 200
    docs = res.json()
    assert len(docs) >= 1
    assert docs[0]["original_filename"] == "resume.txt"
