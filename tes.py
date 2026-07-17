from typing import List, Dict, Any
import math

# -------------------------
# CACHE
# -------------------------

def create_cache(capacity: int) -> Dict[str, Any]:
    if capacity <= 2:
        raise ValueError("Capacity must be > 2")

    return {
        "capacity": capacity,
        "store": {},
        "usage": []  # LRU order
    }


def _make_key(vec: List[float]) -> str:
    return ",".join(f"{round(x, 3):.3f}" for x in vec)


def _update_lru(cache: Dict[str, Any], key: str):
    if key in cache["usage"]:
        cache["usage"].remove(key)
    cache["usage"].append(key)


def _evict(cache: Dict[str, Any]):
    while len(cache["store"]) > cache["capacity"]:
        oldest = cache["usage"].pop(0)
        cache["store"].pop(oldest, None)


# -------------------------
# COSINE SIMILARITY
# -------------------------

def _cosine(a: List[float], b: List[float]) -> float:
    dot = 0.0
    na = 0.0
    nb = 0.0

    for x, y in zip(a, b):
        dot += x * y
        na += x * x
        nb += y * y

    if na == 0 or nb == 0:
        return 0.0

    return dot / (math.sqrt(na) * math.sqrt(nb))


# -------------------------
# VECTOR SEARCH
# -------------------------

def vector_search(
    docs: List[Dict[str, Any]],
    query_embedding: List[float],
    k: int,
    cache: Dict[str, Any]
) -> Dict[str, Any]:

    key = _make_key(query_embedding)

    # CACHE HIT
    if key in cache["store"]:
        _update_lru(cache, key)
        return {"results": cache["store"][key], "cache": cache}

    # COMPUTE
    scores = []
    for doc in docs:
        scores.append({
            "id": doc["id"],
            "score": _cosine(query_embedding, doc["embedding"])
        })

    scores.sort(key=lambda x: x["score"], reverse=True)
    results = scores[:k]

    # STORE IN CACHE
    cache["store"][key] = results
    _update_lru(cache, key)
    _evict(cache)

    return {"results": results, "cache": cache}


# -------------------------
# INPUT + RUN
# -------------------------

docs = [
    {"id": "A", "embedding": [1.0, 0.0, 0.0]},
    {"id": "B", "embedding": [0.9, 0.1, 0.0]},
    {"id": "C", "embedding": [0.0, 1.0, 0.0]}
]

query_embedding = [1.0, 0.0, 0.0]
k = 2

cache = create_cache(3)

# FIRST CALL (miss)
output1 = vector_search(docs, query_embedding, k, cache)

# SECOND CALL (hit)
output2 = vector_search(docs, query_embedding, k, cache)

print("FIRST CALL:\n", output1)
print("\nSECOND CALL:\n", output2)