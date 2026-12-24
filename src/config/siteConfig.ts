// Customize the portfolio here. Asset paths start at public/.
// Use a transparent portrait and an optional GLB/glTF sculpture.
// Leave year blank for undated work or preview blank for a generated schematic.
export const siteConfig = {
  "intro": {
    "heading": "Hey, I’m",
    "welcome": "I study computer science at NJIT and build data pipelines and computer vision systems.",
    "particleColors": ["#A4ABA5", "#D9DFD5"],
    "begin": "Let’s begin"
  },
  "brand": {
    "solid": "Georgi",
    "outline": "Manianchira",
    "label": "Georgi Manianchira",
    "bio": "Computer Science Student@NJIT With a Minor in Business",
    "focus": "Data Engineering/Data Analytics Focused",
    "title": "Georgi Manianchira — Portfolio",
    "description": "Selected work in data engineering, computer vision, analytics and development."
  },
  "assets": {
    "portrait": "/portrait-refined.webp",
    "portraitAlt": "Portrait of Georgi Manianchira",
    "model": "",
    "resume": "/Georgi-Manianchira-Resume.pdf"
  },
  "story": {
    "chapters": [
      "Introduction",
      "Experience",
      "Projects",
      "Contact"
    ],
    "scroll": "Scroll to explore",
    "closing": "Find me here.",
    "project": "Project",
    "resume": "Résumé",
    "social": "LinkedIn",
    "caseStudy": "Case study",
    "approach": "Approach",
    "outcome": "Outcome"
  },
  "projects": [
    {
      "year": "",
      "preview": "/previews/cryptopulse.svg",
      "slug": "cryptopulse",
      "title": "CryptoPulse",
      "category": "Data engineering",
      "tags": [
        "Databricks",
        "dbt Core",
        "Power BI"
      ],
      "steps": [
        "CoinGecko",
        "Delta tables",
        "Gold rankings"
      ],
      "intro": "A Databricks notebook lands ten CoinGecko market snapshots per run. Two dbt models turn the raw JSON into tested performance rankings for a daily Power BI dashboard.",
      "method": "A Bronze, Silver and Gold workflow ingests CoinGecko JSON, converts it into typed Delta tables, and ranks market performance. Unity Catalog governs the tables.",
      "result": "Seven automated quality tests validate model outputs. GitHub Actions triggers dbt builds on push, and a daily-refreshed Power BI dashboard shows price, market cap and 24-hour movement."
    },
    {
      "year": "",
      "preview": "/previews/soccer-vision.svg",
      "slug": "soccer-vision",
      "title": "Soccer Computer Vision Project",
      "category": "Computer vision",
      "tags": [
        "YOLOv8",
        "SoccerNet",
        "Kalman filtering"
      ],
      "steps": [
        "Match footage",
        "Detection",
        "Pitch minimap"
      ],
      "intro": "Three SoccerNet-trained models locate players, the ball and pitch landmarks. Landmark geometry maps detections onto pitch coordinates so each player can be followed across frames.",
      "method": "Three YOLOv8 models trained on SoccerNet detect players, the ball and pitch landmarks. Homography maps image coordinates onto the pitch, while online clustering separates team kits.",
      "result": "Pixel- and pitch-space Kalman filters support tracking across frames. A regression harness measures jumps, jitter and recovery latency across match clips."
    },
    {
      "year": "",
      "preview": "/previews/loan-risk.svg",
      "slug": "loan-risk",
      "title": "Bank Loan Risk Analysis",
      "category": "Analytics",
      "tags": [
        "scikit-learn",
        "Cross-validation"
      ],
      "steps": [
        "Loan records",
        "Risk segments",
        "KPI views"
      ],
      "intro": "Loan notebooks turn borrower records into risk features and compare logistic regression with a decision tree using cross-validation. Explore how the score threshold changes which loans get flagged.",
      "method": "I calculated funded amount, interest rate and debt-to-income indicators, then classified loans into good and bad risk segments.",
      "result": "More than ten visualizations reveal demographic and risk patterns for use in approval analysis."
    },
    {
      "year": "2026",
      "preview": "/previews/sage-advisory.svg",
      "slug": "sage-advisory",
      "title": "Sage Advisory",
      "category": "Web development",
      "tags": [
        "Web development",
        "DNS",
        "Lead intake"
      ],
      "steps": [
        "Website",
        "Intake form",
        "Lead tracking"
      ],
      "intro": "A consulting website designed around the first client conversation.",
      "method": "I designed and deployed the production website, configured hosting and domain DNS, and connected automated data-capture forms.",
      "result": "The intake workflow captures leads and supports process tracking for the consulting team."
    }
  ],
  "contact": {
    "email": "georgiman.1234@gmail.com",
    "handle": "@georgiman06",
    "profile": "https://github.com/georgiman06",
    "linkedInHandle": "in/georgi-manianchira",
    "linkedIn": "https://www.linkedin.com/in/georgi-manianchira/",
    "location": "New Jersey",
    "availability": "Contact for availability"
  }
};

