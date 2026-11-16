def new_player(client, name="Tester", lives=6):
    r = client.post("/api/players", json={"name": name, "character": "alex", "max_lives": lives})
    assert r.status_code == 201
    return r.json()


def mission(client, code):
    return next(m for m in client.get("/api/missions").json() if m["code"] == code)


def test_missions_hide_answers(client):
    data = client.get("/api/missions").json()
    assert len(data) == 19
    assert all("answer" not in m and "explanation" not in m for m in data)
    assert client.get("/api/missions?stage=2").json()[0]["options"]


def test_register_sanitizes_name(client):
    p = new_player(client, name="<b>Steve</b>!!!")
    assert p["name"] == "bSteveb"


def test_terminal_mission_flow_and_no_double_xp(client):
    p = new_player(client)
    m = mission(client, "village_key1")
    body = {"player_id": p["id"], "mission_id": m["id"], "answer": "/home/steve/.key1"}
    first = client.post(f"/api/missions/{m['id']}/submit", json=body).json()
    assert first["correct"] and first["xp_earned"] == 50 and first["reward"] == "OAK_KEY"
    again = client.post(f"/api/missions/{m['id']}/submit", json=body).json()
    assert again["already_done"] and again["xp_earned"] == 0
    assert client.get(f"/api/inventory/{p['id']}").json() == [{"item": "OAK_KEY", "quantity": 1}]
    assert client.get(f"/api/players/{p['id']}").json()["xp"] == 50


def test_wrong_terminal_answer_can_retry(client):
    p = new_player(client)
    m = mission(client, "village_key2")
    bad = client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": "nope"}).json()
    assert bad["correct"] is False
    good = client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": "/home/steve/village/market/.key2"}).json()
    assert good["correct"] is True


def test_quiz_is_single_attempt_and_reveals_answer(client):
    p = new_player(client)
    m = mission(client, "tower_q1")
    wrong = client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": "0"}).json()
    assert wrong["correct"] is False and wrong["correct_answer"] == m["options"][1]
    retry = client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": "1"}).json()
    assert retry["correct"] is False and retry["already_done"]


def test_secret_room_gives_heart(client):
    p = new_player(client)
    m = mission(client, "village_secret")
    r = client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": "/home/steve/village/well/.cellar/chest.txt"}).json()
    assert r["correct"] and r["heart_bonus"] and r["xp_earned"] == 100


def test_complete_game_scores_and_leaderboard(client):
    p = new_player(client, "Ada", lives=4)
    # answer three terminal missions + the secret
    answers = {
        "village_key1": "/home/steve/.key1",
        "village_key2": "/home/steve/village/market/.key2",
        "village_key3": "/home/steve/village/well/.key3",
        "village_secret": "/home/steve/village/well/.cellar/chest.txt",
    }
    for code, ans in answers.items():
        m = mission(client, code)
        client.post(f"/api/missions/{m['id']}/submit", json={"player_id": p["id"], "answer": ans})
    done = client.post("/api/game/complete", json={"player_id": p["id"], "lives_left": 4, "seconds": 90}).json()
    assert done["xp"] == 250 and done["life_bonus"] == 100 and done["score"] == 350
    assert done["rank"] == "Linux Beginner" and done["position"] == 1 and done["secrets"] == 1
    assert "Key Master" in done["achievements"] and "Secret Finder" in done["achievements"]
    board = client.get("/api/leaderboard").json()
    assert board[0]["name"] == "Ada" and board[0]["score"] == 350
    assert client.get(f"/api/achievements/{p['id']}").json()


def test_unknown_player_is_404(client):
    assert client.get("/api/players/999").status_code == 404
    assert client.post("/api/game/complete", json={"player_id": 999, "lives_left": 1, "seconds": 5}).status_code == 404
