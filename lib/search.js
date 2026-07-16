import publicClient from "./publicClient";

const searchApi = {
  search(query, limit = 5) {
    if (!query || query.length < 3) {
      return Promise.resolve([]);
    }

    return publicClient.get("/search", {
      params: { q:query, limit },
    });
  },
};

export default searchApi;
