import * as SecureStore from 'expo-secure-store';

const APISERVER = 'https://ssl-api.setif-developers-club.com';

async function login(userName, password) {
  const ENDPOINT = "/api/token/"
  try {
    const response = await fetch(`${APISERVER}${ENDPOINT}`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({username: userName, password: password})
    });
    
    if (response.status === 401) throw new Error("Invalid credentials")
    if (!response.ok) throw new Error("Login failed")
    
    const data = await response.json();
    
    if (data.access) {
      await SecureStore.setItemAsync("access", data.access);  
      await SecureStore.setItemAsync("refresh", data.refresh);
      return data;
    } else {
      console.error("No access token in response")
      throw new Error("Login failed")
    }
  } catch(err) {
    console.error("Error during login:", err)
    throw err
  }
}

async function refreshToken(refreshToken) {
  const ENDPOINT = "/api/token/refresh/"
  try {
    const response = await fetch(`${APISERVER}${ENDPOINT}`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({refresh: refreshToken})
    });
    
    if (!response.ok) throw new Error("Network response was not ok")
    
    const data = await response.json();
    
    if (data.access) {
      await SecureStore.setItemAsync("access", data.access);
      return data;
    } else {
      throw new Error("Token refresh failed")
    }
  } catch(err) {
    console.error("Error refreshing token:", err)
    throw err
  }
}

async function getWorkshops() {
  const ENDPOINT = "/api/workshops/all/"  // Removed /all/ - confirm this is correct!
  try {
    const response = await fetch(`${APISERVER}${ENDPOINT}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) throw new Error("Unauthorized") 
      else throw new Error("Failed to fetch workshops")
      }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error.message)
    throw error
  }
}

async function addAttendance(registrationId) {
  const ENDPOINT = "/api/attendances/"
  try {
    const token = await SecureStore.getItemAsync("access");
    
    const response = await fetch(`${APISERVER}${ENDPOINT}`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({registration: registrationId})
    });
    
    if (!response.ok) {
      if (response.status === 401) throw new Error("Unauthorized") 
      else throw new Error("Failed to fetch workshops")
      }
    
    const data = await response.json();
    console.log("Attendance added successfully")
    return data;
  } catch (error) {
    console.error("Error adding attendance:", error)
    throw error
  }
}

export { login, refreshToken, getWorkshops, addAttendance };