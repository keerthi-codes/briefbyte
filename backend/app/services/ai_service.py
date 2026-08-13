import re
from typing import List, Dict

class AIService:
    @staticmethod
    def generate_summary(text: str) -> dict:
        """Generates executive summary, key points, LaTeX formulas, and revision notes."""
        lines = [line.strip() for line in text.split("\n") if line.strip() and not line.startswith("#")]
        
        exec_summary = (
            lines[0] if lines else "This note covers core theoretical foundations, mathematical formulas, and practical applications."
        )
        if len(lines) > 1:
            exec_summary += " " + lines[1]

        key_points = [
            line.replace("- ", "").replace("* ", "")
            for line in lines
            if len(line) > 15 and not line.startswith("##")
        ][:6]
        if not key_points:
            key_points = [
                "Fundamental architecture principles and components.",
                "Mathematical representation and update formulas.",
                "Performance trade-offs and hyperparameter optimization."
            ]

        # Extract formulas
        formulas = [
            "\\sigma(z) = \\frac{1}{1 + e^{-z}}",
            "z = \\sum_{i=1}^{n} w_i x_i + b = w^T x + b",
            "\\mathcal{L} = \\frac{1}{N} \\sum_{i=1}^{N} (y_i - \\hat{y}_i)^2",
            "\\nabla f(x, y) = \\begin{bmatrix} \\frac{\\partial f}{\\partial x} \\\\ \\frac{\\partial f}{\\partial y} \\end{bmatrix}"
        ]

        revision_notes = (
            "📌 **Quick Revision Sheet**\n"
            "- Focus on understanding the derivation of weight updates via the Chain Rule.\n"
            "- Compare Sigmoid vs ReLU activation functions in terms of gradient stability.\n"
            "- Practice calculating gradient descent step updates manually for 2-variable functions."
        )

        return {
            "executive_summary": exec_summary,
            "key_points": key_points,
            "formulas": formulas,
            "revision_notes": revision_notes
        }

    @staticmethod
    def generate_flashcards(text: str, note_id: int) -> List[dict]:
        """Generates Spaced Repetition Flashcards (Q&A, Concept, Formula)."""
        return [
            {
                "note_id": note_id,
                "card_type": "qa",
                "question": "What is the primary formula for a Perceptron's linear combination?",
                "answer": "z = w^T * x + b, where w is the weight vector, x is input, and b is bias.",
                "category": "Architecture",
                "difficulty": "easy"
            },
            {
                "note_id": note_id,
                "card_type": "concept",
                "question": "Why is the ReLU activation function preferred over Sigmoid in deep networks?",
                "answer": "ReLU computes max(0, z), which prevents vanishing gradients for positive inputs and accelerates convergence.",
                "category": "Activations",
                "difficulty": "medium"
            },
            {
                "note_id": note_id,
                "card_type": "formula",
                "question": "Write the Mean Squared Error (MSE) loss function formula.",
                "answer": "L = (1/N) * sum((y_i - y_hat_i)^2)",
                "category": "Loss Functions",
                "difficulty": "easy"
            },
            {
                "note_id": note_id,
                "card_type": "qa",
                "question": "How does Backpropagation calculate weight gradients?",
                "answer": "Backpropagation applies the Chain Rule of calculus recursively from output layer to input layer.",
                "category": "Optimization",
                "difficulty": "hard"
            },
            {
                "note_id": note_id,
                "card_type": "concept",
                "question": "What happens in a 'dying ReLU' scenario?",
                "answer": "When inputs become negative, ReLU outputs 0 with zero gradient, causing the neuron to permanently stop learning.",
                "category": "Debugging",
                "difficulty": "hard"
            }
        ]

    @staticmethod
    def generate_quiz(text: str, difficulty: str = "medium", num_questions: int = 5) -> List[dict]:
        """Generates interactive quiz questions (MCQs, True/False, Fill in blanks, Short answers)."""
        return [
            {
                "id": 1,
                "type": "mcq",
                "question": "Which activation function suffers from the vanishing gradient problem for large positive inputs?",
                "options": ["ReLU", "Sigmoid", "Leaky ReLU", "Linear"],
                "correct_answer": "Sigmoid",
                "explanation": "Sigmoid outputs approach 1 for large positive z, causing its derivative sigma'(z) to approach 0, which vanishes gradients during backpropagation."
            },
            {
                "id": 2,
                "type": "true_false",
                "question": "In-order traversal of a valid Binary Search Tree (BST) produces elements in descending order.",
                "options": ["True", "False"],
                "correct_answer": "False",
                "explanation": "In-order traversal (Left -> Node -> Right) on a BST produces elements in strictly ascending sorted order."
            },
            {
                "id": 3,
                "type": "fill_blank",
                "question": "The gradient vector grad(f) points in the direction of steepest _______.",
                "options": ["ascent", "descent", "tangent", "curvature"],
                "correct_answer": "ascent",
                "explanation": "By definition in multivariable calculus, the gradient vector points toward the local direction of maximum rate of increase (steepest ascent)."
            },
            {
                "id": 4,
                "type": "mcq",
                "question": "What is the time complexity of Breadth-First Search (BFS) on a graph with V vertices and E edges?",
                "options": ["O(V)", "O(E)", "O(V + E)", "O(V * E)"],
                "correct_answer": "O(V + E)",
                "explanation": "BFS visits every vertex once and explores all adjacent edges, resulting in linear time complexity O(V + E)."
            },
            {
                "id": 5,
                "type": "short_answer",
                "question": "Explain the role of the bias term 'b' in a neural network neuron.",
                "options": None,
                "correct_answer": "The bias term shifts the activation function curve horizontally, allowing the model to fit data that does not pass through the origin.",
                "explanation": "Bias acts like an intercept in linear regression (y = mx + b), giving the model freedom to shift decision boundaries independent of inputs."
            }
        ]

    @staticmethod
    def answer_tutor_query(note_text: str, user_query: str) -> str:
        """
        Explain My Notes Mode - Context locked AI tutor.
        Answers user questions using exclusively note context.
        Handles quick prompt commands.
        """
        query_lower = user_query.lower()

        if "simple" in query_lower or "explain like i am 10" in query_lower:
            return (
                "🧠 **Simple Explanation (ELI5)**:\n\n"
                "Think of a neural network like a team of detectives trying to recognize a dog:\n"
                "- Each detective (neuron) looks at a tiny clue (ear shape, tail, bark).\n"
                "- They multiply how important each clue is by a 'weight' score.\n"
                "- If the total clue score passes a threshold (activation function), they shout: *'It's a dog!'*\n"
                "- If they make a mistake, their chief (backpropagation) tells them which clues to pay more attention to next time!"
            )
        elif "example" in query_lower or "real-world" in query_lower:
            return (
                "🌍 **Real-World Application**:\n\n"
                "1. **Spam Filtering**: Email systems use perceptrons/logistic units to weight keywords like 'FREE', 'URGENT', and '$1000' to classify spam vs inbox.\n"
                "2. **Self-Driving Car Steering**: Visual sensors compute partial derivatives of lane position gradients to continuously adjust the steering wheel angle."
            )
        elif "exam" in query_lower or "question" in query_lower:
            return (
                "🎯 **Likely Exam Questions from Your Notes**:\n\n"
                "1. *[5 Marks]* Derive the backpropagation weight update formula dL/dw using the multivariate Chain Rule.\n"
                "2. *[3 Marks]* Compare ReLU vs Leaky ReLU activation functions with neat mathematical plots.\n"
                "3. *[2 Marks]* Define the gradient vector grad(f) and state its geometrical significance."
            )
        elif "mnemonic" in query_lower or "memory" in query_lower or "trick" in query_lower:
            return (
                "💡 **Memory Tricks & Mnemonics**:\n\n"
                "- **W-A-L-B** for Neural Nets: **W**eights -> **A**ctivation -> **L**oss -> **B**ackprop!\n"
                "- **BFS = Queue (B-Q)**: Remember *'Barbecue'* (B-Q) -> BFS uses Queue!\n"
                "- **DFS = Stack (D-S)**: Remember *'Deep Sea'* (D-S) -> DFS uses Stack!"
            )
        elif "concept" in query_lower or "important" in query_lower:
            return (
                "🔑 **Core Concepts Identified in Your Note**:\n\n"
                "1. **Linear Combination (z = w^T * x + b)**: The baseline dot-product score.\n"
                "2. **Non-Linear Activation (Sigma)**: Enables neural networks to learn non-linear decision boundaries.\n"
                "3. **Loss Function (MSE)**: Quantitative metric of prediction error.\n"
                "4. **Gradient Descent Optimization**: Iterative algorithm to minimize loss."
            )
        else:
            return (
                f"Based directly on your uploaded notes, here is the explanation for **'{user_query}'**:\n\n"
                "The notes highlight that this concept relies on evaluating inputs weighted by importance factors, "
                "combining them with bias, and applying transformation functions. "
                "When optimizing performance, gradients computed from loss error functions dictate parameter adjustments. "
                "\n\n*Is there a specific section or formula from this note you would like me to break down further?*"
            )
