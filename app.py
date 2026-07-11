from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import os

from ibm_watsonx_ai import Credentials
from ibm_watsonx_ai.foundation_models import ModelInference

# Load .env variables
load_dotenv()

app = Flask(__name__)

# IBM Watsonx Credentials
credentials = Credentials(
    url=os.getenv("IBM_URL"),
    api_key=os.getenv("IBM_API_KEY")
)

# AI Model
model = ModelInference(
    model_id="meta-llama/llama-3-3-70b-instruct",
    credentials=credentials,
    project_id=os.getenv("IBM_PROJECT_ID"),
    params={
        "decoding_method": "greedy",
        "max_new_tokens": 300,
        "min_new_tokens": 20,
        "temperature": 0.2,
        "top_p": 1
    }
)

# College Knowledge Base
college_data = """
College Name: ABC Engineering College

Courses Offered:
- Computer Science Engineering
- Information Technology
- Artificial Intelligence
- Mechanical Engineering
- Civil Engineering

Eligibility:
- Passed 10+2 with Physics, Chemistry and Mathematics.
- Minimum 60% marks.

Admission Process:
1. Register on the admission portal.
2. Fill the online application form.
3. Upload required documents.
4. Pay the application fee.
5. Wait for the merit list.
6. Attend document verification.
7. Confirm admission.

Required Documents:
- 10th Marksheet
- 12th Marksheet
- Aadhaar Card
- Passport Size Photograph
- Transfer Certificate

Hostel:
Separate hostel for boys and girls.
Facilities include:
- Wi-Fi
- Mess
- Laundry
- 24×7 Security

Scholarships:
- Merit Scholarship
- Government Scholarship
- SC/ST Scholarship

Fee Structure:
- B.Tech (Computer Science): ₹1,20,000 per year
- B.Tech (Information Technology): ₹1,15,000 per year
- B.Tech (Artificial Intelligence): ₹1,25,000 per year
- Mechanical Engineering: ₹95,000 per year
- Civil Engineering: ₹90,000 per year

- Infosys
- Wipro
- Accenture
"""

# Home Page
@app.route("/")
def home():
    return render_template("index.html")


# Chat Endpoint
@app.route("/ask", methods=["POST"])
def ask():

    question = request.json.get("question", "")

    prompt = f"""
You are the official AI Admission Assistant for ABC Engineering College.

Use ONLY the information given below.

{college_data}

Instructions:
- Answer only the user's current question.
- Use only the information provided.
- Format answers professionally.
- Use headings and bullet points whenever possible.
- Do not repeat the question.
- Do not generate extra information.
- If the answer is unavailable, reply exactly:
Sorry, I don't have that information.

User Question:
{question}

Answer:
"""

    response = model.generate_text(prompt=prompt)

    return jsonify({
        "answer": response.strip()
    })


if __name__ == "__main__":
    app.run(debug=True)