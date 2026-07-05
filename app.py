import requests
from dotenv import load_dotenv
load_dotenv()
import json
import os
from flask import Flask, render_template, request, redirect, url_for, flash

app = Flask(__name__)
app.secret_key = "change-this-to-a-random-secret-key"  # needed for flash messages

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "projects.json")


def load_projects():
    """Read project data from the JSON file."""
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


@app.route("/")
def home():
    projects = load_projects()
    # Show only the first 3 on the homepage as "featured"
    featured = projects[:3]
    return render_template("index.html", projects=featured)


@app.route("/projects")
def projects():
    all_projects = load_projects()
    return render_template("projects.html", projects=all_projects)


@app.route("/projects/<project_id>")
def project_detail(project_id):
    all_projects = load_projects()
    project = next((p for p in all_projects if p["id"] == project_id), None)
    if project is None:
        return render_template("404.html"), 404
    return render_template("project_detail.html", project=project)


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        name = request.form.get("name")
        email = request.form.get("email")
        message = request.form.get("message")
        # For now, just flash a confirmation.
        # Later we can wire this to send an actual email (Flask-Mail) or save to a DB.
        flash("Thanks for reaching out! I'll get back to you soon.", "success")
        return redirect(url_for("contact"))
    return render_template("contact.html")

@app.route("/api/github-stats")
def github_stats():
    token = os.environ.get("GITHUB_TOKEN")
    username = os.environ.get("GITHUB_USERNAME")

    query = """
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
    """
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.post(
        "https://api.github.com/graphql",
        json={"query": query, "variables": {"username": username}},
        headers=headers
    )
    return response.json()


if __name__ == "__main__":
    app.run(debug=True)
