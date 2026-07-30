import axios from "axios";
import { endpoint } from "../../util/apiRequest";

export const registerUser = (data) => axios.post(endpoint("/register"), data);

export const login = (data) => axios.post(endpoint("/login"), data);
