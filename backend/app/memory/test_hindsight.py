from backend.app.memory.hindsight_connection import (
    get_hindsight_client,
    HINDSIGHT_BANK_ID
)

def main():
    print("Connecting to Hindsight...")

    client = get_hindsight_client()

    try:
        version = client.get_version()
        print("API connection successful!")
        print("Hindsight API version:", version.api_version)

        print("\nStoring test memory...")

        client.retain(
            bank_id=HINDSIGHT_BANK_ID,
            content=(
                "RecallOps test memory: A database connection pool "
                "exhaustion can cause payment service failures. "
                "Investigate active connections and pool utilization. "
                "This is a test observation, not a verified resolution."
            ),
            context="RecallOps AI connection test"
        )

        print("Memory stored successfully!")

        print("\nRetrieving test memory...")

        result = client.recall(
            bank_id=HINDSIGHT_BANK_ID,
            query="What can cause payment service database connection failures?"
        )

        if result.results:
            print("Memory retrieval successful!")
            for memory in result.results:
                print("-", memory.text)
        else:
            print("No memories returned yet. Processing may take time.")

    finally:
        client.close()

if __name__ == "__main__":
    main()
