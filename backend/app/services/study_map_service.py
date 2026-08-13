from typing import List, Dict

class StudyMapService:
    @staticmethod
    def get_study_map_graph() -> dict:
        """
        Generates full knowledge graph hierarchy:
        Subject -> Chapter -> Concept -> Subconcepts
        With mastery status, scores, review dates, and AI study insights.
        """
        nodes = [
            # Artificial Intelligence Subject
            {
                "id": 1,
                "name": "Perceptron & Neurons",
                "subject": "Artificial Intelligence",
                "chapter": "Neural Networks",
                "description": "Foundational building block of neural architecture, weight vectors, and bias terms.",
                "mastery_status": "mastered",
                "mastery_score": 92.0,
                "review_count": 4,
                "last_reviewed": "2026-08-10T14:30:00",
                "exam_relevance": "High"
            },
            {
                "id": 2,
                "name": "Activation Functions",
                "subject": "Artificial Intelligence",
                "chapter": "Neural Networks",
                "description": "Sigmoid, ReLU, Leaky ReLU, Softmax, non-linear mapping.",
                "mastery_status": "needs_revision",
                "mastery_score": 68.0,
                "review_count": 2,
                "last_reviewed": "2026-07-30T10:15:00",
                "exam_relevance": "High"
            },
            {
                "id": 3,
                "name": "Backpropagation & Chain Rule",
                "subject": "Artificial Intelligence",
                "chapter": "Optimization",
                "description": "Computing gradient vectors dL/dw recursively for loss reduction.",
                "mastery_status": "weak_area",
                "mastery_score": 42.0,
                "review_count": 1,
                "last_reviewed": "2026-07-20T16:45:00",
                "exam_relevance": "Critical"
            },
            {
                "id": 4,
                "name": "Gradient Descent Variants",
                "subject": "Artificial Intelligence",
                "chapter": "Optimization",
                "description": "Batch, Mini-batch, Stochastic (SGD), Adam Optimizer.",
                "mastery_status": "needs_revision",
                "mastery_score": 58.0,
                "review_count": 2,
                "last_reviewed": "2026-08-01T09:00:00",
                "exam_relevance": "Medium"
            },
            {
                "id": 5,
                "name": "Convolutional Neural Nets (CNN)",
                "subject": "Artificial Intelligence",
                "chapter": "Computer Vision",
                "description": "Kernel filters, feature maps, pooling layers, receptive field.",
                "mastery_status": "not_studied",
                "mastery_score": 0.0,
                "review_count": 0,
                "last_reviewed": None,
                "exam_relevance": "High"
            },
            
            # Mathematics Subject
            {
                "id": 6,
                "name": "Partial Derivatives",
                "subject": "Mathematics",
                "chapter": "Multivariable Calculus",
                "description": "Rate of change w.r.t single variable holding others constant.",
                "mastery_status": "mastered",
                "mastery_score": 88.0,
                "review_count": 3,
                "last_reviewed": "2026-08-11T11:20:00",
                "exam_relevance": "High"
            },
            {
                "id": 7,
                "name": "Gradient Vector & Directional Derivative",
                "subject": "Mathematics",
                "chapter": "Multivariable Calculus",
                "description": "Vector grad(f) pointing towards direction of steepest ascent.",
                "mastery_status": "needs_revision",
                "mastery_score": 64.0,
                "review_count": 2,
                "last_reviewed": "2026-08-05T15:10:00",
                "exam_relevance": "Critical"
            },
            {
                "id": 8,
                "name": "Lagrange Multipliers",
                "subject": "Mathematics",
                "chapter": "Optimization",
                "description": "Constrained optimization using grad(f) = lambda * grad(g).",
                "mastery_status": "weak_area",
                "mastery_score": 35.0,
                "review_count": 1,
                "last_reviewed": "2026-07-15T18:00:00",
                "exam_relevance": "High"
            },

            # Computer Science Subject
            {
                "id": 9,
                "name": "Binary Search Trees (BST)",
                "subject": "Computer Science",
                "chapter": "Data Structures",
                "description": "Sorted tree structure with left < parent < right property.",
                "mastery_status": "mastered",
                "mastery_score": 95.0,
                "review_count": 5,
                "last_reviewed": "2026-08-12T08:30:00",
                "exam_relevance": "Medium"
            },
            {
                "id": 10,
                "name": "Graph Traversal (BFS & DFS)",
                "subject": "Computer Science",
                "chapter": "Algorithms",
                "description": "Queue-based BFS for shortest paths and Stack-based DFS for topological sorting.",
                "mastery_status": "mastered",
                "mastery_score": 90.0,
                "review_count": 4,
                "last_reviewed": "2026-08-09T13:00:00",
                "exam_relevance": "High"
            }
        ]

        links = [
            {"source": 1, "target": 2, "relation": "prerequisite"},
            {"source": 2, "target": 3, "relation": "prerequisite"},
            {"source": 3, "target": 4, "relation": "subtopic"},
            {"source": 1, "target": 5, "relation": "prerequisite"},
            {"source": 6, "target": 7, "relation": "prerequisite"},
            {"source": 7, "target": 3, "relation": "cross_subject_dependency"}, # Gradient in Calculus connects to Backprop in AI!
            {"source": 7, "target": 8, "relation": "subtopic"},
            {"source": 9, "target": 10, "relation": "related"}
        ]

        insights = [
            "🧠 **Study Alert**: You studied 'Perceptron & Neurons' 4 times and achieved 92% mastery!",
            "⚠️ **Revision Overdue**: You haven't revised 'Backpropagation & Chain Rule' in 24 days. Mastery dropped to 42%.",
            "🔗 **Cross-Subject Link**: 'Gradient Vectors' (Calculus) is a critical prerequisite for 'Backpropagation' (AI).",
            "🎯 **Exam Probability**: 'Backpropagation' and 'Lagrange Multipliers' are marked 85%+ likely in upcoming exams.",
            "💡 **Recommendation**: Spend 15 minutes today on Backpropagation flashcards to convert it into a Mastered concept."
        ]

        return {
            "nodes": nodes,
            "links": links,
            "insights": insights
        }
