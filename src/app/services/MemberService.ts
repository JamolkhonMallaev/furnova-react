import axios from "axios";
import { serverApi } from "../../lib/config";
import {
  LoginInput,
  Customer,
  MemberInput,
  CustomerUpdateInput,
} from "../../lib/types/member";

class MemberService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getTopCustomers(): Promise<Customer[]> {
    try {
      const url = this.path + "/member/top-customers";
      const result = await axios.get(url);
      const payload = result.data;
      const customers = Array.isArray(payload)
        ? payload
        : (payload?.topCustomers ?? payload?.customers ?? payload?.data);

      if (!Array.isArray(customers)) {
        throw new Error("Unexpected response from /member/top-customers");
      }

      return customers;
    } catch (err) {
      console.log("Error, getTopUsers", err);
      throw err;
    }
  }

  public async getRestaurant(): Promise<Customer> {
    try {
      const url = this.path + "/member/restaurant";
      const result = await axios.get(url);

      const restaurant: Customer = result.data;
      return restaurant;
    } catch (err) {
      console.log("Error, getRestaurant", err);
      throw err;
    }
  }

  public async signup(input: MemberInput): Promise<Customer> {
    try {
      const url = this.path + "/customer/signup";
      const result = await axios.post(url, input, { withCredentials: true });

      const customer: Customer =
        result.data.customer ?? result.data.member ?? result.data;
      if (!customer?._id)
        throw new Error("Signup response did not include a customer");
      localStorage.setItem("memberData", JSON.stringify(customer));

      return customer;
    } catch (err) {
      console.log("Error, signup", err);
      throw err;
    }
  }

  public async login(input: LoginInput): Promise<Customer> {
    try {
      const url = this.path + "/customer/login";
      const result = await axios.post(url, input, { withCredentials: true });

      const customer: Customer =
        result.data.customer ?? result.data.member ?? result.data;
      if (!customer?._id)
        throw new Error("Login response did not include a customer");
      localStorage.setItem("memberData", JSON.stringify(customer));

      return customer;
    } catch (err) {
      console.log("Error, login", err);
      throw err;
    }
  }

  public async logout(): Promise<void> {
    try {
      const url = this.path + "/customer/logout";
      const result = await axios.post(url, {}, { withCredentials: true });

      localStorage.removeItem("memberData");

      return result.data.logout;
    } catch (err) {
      console.log("Error, logout", err);
      throw err;
    }
  }

  public async updateMember(input: CustomerUpdateInput): Promise<Customer> {
    try {
      const formData = new FormData();
      formData.append("name", input.name || "");
      formData.append("phone", input.phone || "");
      formData.append("address", input.address || "");
      formData.append("description", input.description || "");

      if (input.image instanceof File) {
        formData.append("image", input.image);
      }

      const result = await axios(`${serverApi}/customer/update`, {
        method: "POST",
        data: formData,
        withCredentials: true,
      });

      const customer: Customer = result.data.customer ?? result.data;
      localStorage.setItem("memberData", JSON.stringify(customer));
      return customer;
    } catch (err) {
      console.log("Error, updateMember", err);
      throw err;
    }
  }
}

export default MemberService;
