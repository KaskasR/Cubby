"""Cognee success check (RULES.md): load the sample files, quit, then ask in a fresh process.

    python backend/memory_app.py load
    python backend/memory_app.py ask "What caused the incident and which ticket is related?"

Each file in data/ goes into its own dataset, so answers can show which source they came from.
"""
import asyncio
import sys

from cognee_setup import cognee, dataset_name_for, source_files


async def load() -> None:
    for path in source_files():
        dataset = dataset_name_for(path)
        text = path.read_text()
        await cognee.remember(f"Source: {path.name}\n\n{text}", dataset_name=dataset)
        print(f"Loaded {path.name} into dataset '{dataset}'")
    print("Done. You can quit now; memory is stored on disk.")


async def ask(question: str) -> None:
    datasets = [dataset_name_for(p) for p in source_files()]
    results = await cognee.recall(question, datasets=datasets)
    if not results:
        print("No answer: memory is empty. Run the load step first.")
        return
    for result in results:
        print(result)


if __name__ == "__main__":
    command = sys.argv[1] if len(sys.argv) > 1 else ""
    if command == "load":
        asyncio.run(load())
    elif command == "ask":
        asyncio.run(ask(" ".join(sys.argv[2:])))
    else:
        print('Usage: python backend/memory_app.py load | ask "your question"')
