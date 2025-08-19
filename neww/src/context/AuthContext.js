const login = async (form) => {
  try {
    const res = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.email, password: form.password }),
    });

    if (!res.ok) {
      const msg = await res.text();
      throw new Error(msg || "Login failed");
    }

    const data = await res.json();

    // save token + role returned by backend
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);

    return data; // contains {token, role, email}
  } catch (err) {
    return { error: err.message };
  }
};
