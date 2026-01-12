from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PipelineRequest(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

def is_dag(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> bool:
    """
    Check if the graph formed by nodes and edges is a Directed Acyclic Graph (DAG).
    Uses DFS to detect cycles.
    """
    # Build adjacency list
    graph = {}
    node_ids = {node['id'] for node in nodes}
    
    # Initialize graph with all nodes
    for node_id in node_ids:
        graph[node_id] = []
    
    # Add edges to graph
    for edge in edges:
        source = edge.get('source')
        target = edge.get('target')
        if source and target and source in graph:
            graph[source].append(target)
    
    # Track visited nodes and nodes in current DFS path
    visited = set()
    rec_stack = set()  # recursion stack to detect cycles
    
    def has_cycle(node: str) -> bool:
        """DFS helper to detect cycles"""
        visited.add(node)
        rec_stack.add(node)
        
        # Check all neighbors
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                if has_cycle(neighbor):
                    return True
            elif neighbor in rec_stack:
                # Found a back edge, cycle detected
                return True
        
        rec_stack.remove(node)
        return False
    
    # Check for cycles starting from each unvisited node
    for node_id in node_ids:
        if node_id not in visited:
            if has_cycle(node_id):
                return False
    
    return True

@app.get('/')
def read_root():
    return {'Ping': 'Pong'}

@app.post('/pipelines/parse')
def parse_pipeline(pipeline: PipelineRequest):
    nodes = pipeline.nodes
    edges = pipeline.edges
    
    num_nodes = len(nodes)
    num_edges = len(edges)
    is_dag_result = is_dag(nodes, edges)
    
    return {
        'num_nodes': num_nodes,
        'num_edges': num_edges,
        'is_dag': is_dag_result
    }   
