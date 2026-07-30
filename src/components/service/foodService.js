import axios from "axios";
import { endpoint, request } from "../../util/apiRequest";

const FOOD_URL = endpoint("/foods");

export const fetchFoodList = () =>
  request("Fetching food list", async () => (await axios.get(FOOD_URL)).data);

export const fetchFoodDetails = (id) =>
  request("Fetching food details", async () => (await axios.get(`${FOOD_URL}/${id}`)).data);
