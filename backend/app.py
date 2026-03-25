from dotenv import load_dotenv
import os
from groq import Groq
from flask import Flask, request, jsonify
from flask_cors import CORS

load_dotenv()

GROQ_API_KEY = os.getenv('GROQ_API_KEY')
if not GROQ_API_KEY:
    raise RuntimeError('GROQ_API_KEY is not set. Add it to your .env file.')

app = Flask(__name__)
CORS(app)

client = Groq(api_key=GROQ_API_KEY)

PROMPT_TEMPLATE = (
    "You are an expert email assistant. "
    "Generate a highly effective {tone} reply to the following email: {email_text}. "
    "Ensure the output is only the reply text itself."
)


def build_prompt(email_text: str, tone: str) -> str:
    return PROMPT_TEMPLATE.format(tone=tone, email_text=email_text)


@app.route('/generate-reply', methods=['POST'])
def generate_reply():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({'error': 'Invalid JSON'}), 400

    email_text = data.get('email_text', '').strip()
    tone = data.get('tone', '').strip()

    if not email_text:
        return jsonify({'error': 'email_text is required'}), 400
    if tone not in ('formal', 'casual', 'professional'):
        return jsonify({'error': 'Invalid tone value'}), 400

    prompt = build_prompt(email_text, tone)

    try:
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
        )
        reply_text = chat_completion.choices[0].message.content.strip()
        return jsonify({'reply': reply_text}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
