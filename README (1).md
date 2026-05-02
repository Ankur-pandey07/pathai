# 🧠 Path AI — Sentiment Analysis & Recommendation System

![Python](https://img.shields.io/badge/Python-3.8+-blue?style=flat-square&logo=python)
![Flask](https://img.shields.io/badge/Flask-Web%20App-black?style=flat-square&logo=flask)
![BERT](https://img.shields.io/badge/BERT-93.5%25%20Accuracy-green?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

> A smart web application that analyzes sentiment from user reviews and provides personalized product/movie recommendations using state-of-the-art NLP and Machine Learning models.

---

## 🚀 Live Demo

User submits a review → System analyzes sentiment → Recommends top products/movies

---

## ✨ Features

- 🔍 **Sentiment Classification** — Positive / Negative / Neutral
- 🎯 **BERT Fine-tuned Model** — 93.5% accuracy, 92.9% F1-Score
- 🎬 **Personalized Recommendations** — Based on sentiment + user history
- 📊 **Multiple ML Models** — Naive Bayes, SVM, Random Forest, LSTM, BERT
- 🌐 **Web App** — Clean UI built with Flask + Bootstrap

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| Language | Python 3.8+ |
| NLP | NLTK, SpaCy, Hugging Face Transformers (BERT) |
| ML Models | Scikit-learn, TensorFlow |
| Backend | Flask |
| Database | MySQL |
| Frontend | HTML, CSS, Bootstrap |

---

## 🤖 Models Used

| Model | Accuracy |
|-------|----------|
| Naive Bayes | Baseline |
| SVM | - |
| Random Forest | - |
| LSTM | - |
| **BERT (fine-tuned)** | **93.5% ✅** |

---

## 📊 Dataset

- **Amazon Product Reviews** — Product sentiment analysis
- **IMDb Movie Reviews** — Movie sentiment analysis

---

## ⚙️ How It Works

```
1. User submits a text review
        ↓
2. Text Preprocessing
   (Tokenization → Stopword Removal → Lemmatization)
        ↓
3. BERT Model classifies sentiment
   → Positive / Negative / Neutral (93.5% accuracy)
        ↓
4. Sentiment score fed into Collaborative Filtering
        ↓
5. Top-N personalized recommendations shown
```

---

## 📈 Results

| Metric | Score |
|--------|-------|
| BERT Accuracy | **93.5%** |
| BERT F1-Score | **92.9%** |
| Recommendation RMSE | **0.847** |
| Improvement over baseline | **12.3% better** |

---

## 🚀 Getting Started

### Prerequisites
```bash
pip install -r requirements.txt
```

### Run the app
```bash
python app.py
```

Then open `http://localhost:5000` in your browser.

---

## 👨‍💻 Team

| Name | Role |
|------|------|
| **Ankur Pandey** | Developer |
| **Yatendar Upadhyay** | Developer |
| **Tarun Kumar** | Developer |

**Guide:** Ms. Dr. Ritu Agarwal (HOD, IT Department)

---

## 🏫 College

**RKGIT Ghaziabad** | B.Tech CSE | AKTU | 2025-26

---

## 📬 Contact

- GitHub: [@Ankur-pandey07](https://github.com/Ankur-pandey07)

---

⭐ **If you found this project helpful, please give it a star!**
