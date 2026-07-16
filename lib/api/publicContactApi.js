import publicClient from "../publicClient";

const publicContactApi = {
  create(data) {
    return publicClient.post("/contacts", data);
  },
};

export default publicContactApi;
