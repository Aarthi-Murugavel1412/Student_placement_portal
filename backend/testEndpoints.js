require("dotenv").config();
const axios = require("axios");

const API_BASE = "http://localhost:5000/api";

// Use a token for testing - you may need to adjust this
const testToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZWQzZTM5ZTY0YzYzN2VmMGFlNWFjMSIsImlhdCI6MTcyNDU2Njc3OCwiZXhwIjoxNzI0NjUzMTc4fQ.2D0qNzR8QzYkZXI5MzQ1Nzg5MDEyMzQ1Njc4OTAxMjM0NTY3ODk=";

const testEndpoints = async () => {
  try {
    console.log("\n🧪 TESTING CYBERSECURITY EXPERT SEARCH ENDPOINTS");
    console.log("=".repeat(80));

    // Test 1: Search cybersecurity experts with min 6 skills
    console.log(
      "\n1️⃣ Testing: GET /api/expertise/search/cybersecurity?minSkills=6",
    );
    try {
      const response = await axios.get(
        `${API_BASE}/expertise/search/cybersecurity?minSkills=6`,
        {
          headers: { Authorization: `Bearer ${testToken}` },
        },
      );
      console.log(`✅ Success! Found ${response.data.count} experts`);
      if (response.data.data && response.data.data.length > 0) {
        console.log(`   First expert: ${response.data.data[0].full_name}`);
      }
    } catch (err) {
      console.log(`⚠️ Error: ${err.response?.data?.message || err.message}`);
    }

    // Test 2: Filter by branch (CSE)
    console.log(
      "\n2️⃣ Testing: GET /api/expertise/search/cybersecurity?minSkills=6&branch=CSE",
    );
    try {
      const response = await axios.get(
        `${API_BASE}/expertise/search/cybersecurity?minSkills=6&branch=CSE`,
        {
          headers: { Authorization: `Bearer ${testToken}` },
        },
      );
      console.log(`✅ Success! Found ${response.data.count} CSE experts`);
    } catch (err) {
      console.log(`⚠️ Error: ${err.response?.data?.message || err.message}`);
    }

    // Test 3: Generic search for any category
    console.log(
      "\n3️⃣ Testing: GET /api/expertise/search?category=Programming Languages&minSkills=3",
    );
    try {
      const response = await axios.get(
        `${API_BASE}/expertise/search?category=Programming%20Languages&minSkills=3&level=Expert`,
        {
          headers: { Authorization: `Bearer ${testToken}` },
        },
      );
      console.log(
        `✅ Success! Found ${response.data.count} programming experts`,
      );
    } catch (err) {
      console.log(`⚠️ Error: ${err.response?.data?.message || err.message}`);
    }

    console.log("\n" + "=".repeat(80));
    console.log("✅ Endpoint testing complete!\n");
  } catch (err) {
    console.error("Test error:", err.message);
  }
};

testEndpoints();
