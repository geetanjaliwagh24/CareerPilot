from fastapi.testclient import TestClient

def test_register_and_login(client: TestClient):
    # 1. Register a student
    reg_data = {
        "email": "teststudent@college.edu",
        "password": "strongpassword123",
        "full_name": "Test Student",
        "role": "student"
    }
    res = client.post("/api/v1/auth/register", json=reg_data)
    assert res.status_code == 200
    assert "access_token" in res.json()

    # 2. Login
    login_data = {
        "username": "teststudent@college.edu",
        "password": "strongpassword123"
    }
    res = client.post("/api/v1/auth/login", data=login_data)
    assert res.status_code == 200
    token = res.json()["access_token"]
    assert token is not None

    # 3. Access protected route (e.g., getting current user profile - assuming such an endpoint exists or just auth works)
    # Testing general auth headers
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/api/v1/applications/student/me", headers=headers)
    # The endpoint might return 200 with an empty list of applications
    assert res.status_code == 200
