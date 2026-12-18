
import re
import math
import json
import sys
from collections import Counter, defaultdict

# Training data
training_data = [
    ("cannot login password reset account locked", "Account"),
    ("forgot my password login problem username", "Account"),
    ("account access authentication issue", "Account"),

    ("payment failed transaction money deducted", "Payment"),
    ("card payment billing invoice charge issue", "Payment"),
    ("unable to pay online payment error", "Payment"),

    ("app not working website error technical bug", "Technical"),
    ("page not loading server error crash", "Technical"),
    ("system slow application problem", "Technical"),

    ("refund money back return payment", "Refund"),
    ("cancel order refund request", "Refund"),
    ("need my money returned", "Refund"),

    ("general question help support information", "General"),
    ("contact customer service need assistance", "General"),
    ("please provide more information", "General"),
]


def tokenize(text):
    return re.findall(r"[a-z]+", text.lower())


class TicketClassifier:

    def __init__(self):
        self.word_counts = defaultdict(Counter)
        self.category_counts = Counter()
        self.vocabulary = set()
        self.total_documents = 0

    def train(self, data):
        for text, category in data:
            words = tokenize(text)

            self.category_counts[category] += 1
            self.total_documents += 1

            for word in words:
                self.word_counts[category][word] += 1
                self.vocabulary.add(word)

    def predict(self, text):
        words = tokenize(text)

        if not words:
            return {
                "category": "General",
                "confidence": 0
            }

        scores = {}

        for category in self.category_counts:

            total_words = sum(
                self.word_counts[category].values()
            )

            score = math.log(
                self.category_counts[category]
                / self.total_documents
            )

            for word in words:
                count = self.word_counts[category][word]

                probability = (count + 1) / (
                    total_words + len(self.vocabulary)
                )

                score += math.log(probability)

            scores[category] = score

        max_score = max(scores.values())

        exp_scores = {
            category: math.exp(score - max_score)
            for category, score in scores.items()
        }

        best_category = max(exp_scores, key=exp_scores.get)

        confidence = (
            exp_scores[best_category]
            / sum(exp_scores.values())
        ) * 100

        return {
            "category": best_category,
            "confidence": round(confidence, 2)
        }


# Train model
classifier = TicketClassifier()
classifier.train(training_data)


# Run prediction
if __name__ == "__main__":

    try:
        # Accept ticket details as command-line arguments
        text = " ".join(sys.argv[1:])

        result = classifier.predict(text)

        print(json.dumps(result))

    except Exception as error:
        print(json.dumps({
            "error": str(error)
        }))

        sys.exit(1)
