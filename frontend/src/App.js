import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    price: "",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSearchClick = () => {
    setActiveSearch(searchTerm);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearchClick();
    }
  };

  // --- This was the function causing the error ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Create the data object
    const productData = {
      id: parseInt(formData.id),
      name: formData.name,
      price: parseFloat(formData.price),
      description: formData.description,
    };

    try {
      let response;
      if (editingId) {
        response = await fetch(`${API_URL}/product/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        });
      } else {
        response = await fetch(`${API_URL}/product`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        });
      }

      // 1. Check if the server response is OK (status code 200-299)
      if (!response.ok) {
        // Try to read the error message from the server
        const errorData = await response.json();
        throw new Error(errorData.detail || "Server failed to save product");
      }

      // 2. If successful, clear form and show success message
      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
      setFormData({ id: "", name: "", price: "", description: "" });
      setEditingId(null);
      fetchProducts();

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      // 3. Log the actual error to the console
      console.error("Error details:", error);
      setMessage(`Error: ${error.message}`); // Show the error on screen
    }
  };
  // ----------------------------------------------

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      id: product.id,
      name: product.name,
      price: product.price,
      description: product.description,
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await fetch(`${API_URL}/product/${id}`, {
          method: "DELETE",
        });
        setMessage("Product deleted successfully!");
        setTimeout(() => setMessage(""), 3000);
        fetchProducts();
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const filteredProducts = products.filter((product) => {
    if (activeSearch === "") return true;
    return (
      product.name.toLowerCase().includes(activeSearch.toLowerCase()) ||
      product.description.toLowerCase().includes(activeSearch.toLowerCase()) ||
      product.id.toString().includes(activeSearch)
    );
  });

  return (
    <div className="App">
      <header className="App-header">
        <h1>Product Manager</h1>
      </header>

      <main className="container">
        {message && <div className="success-msg">{message}</div>}

        <section className="form-section">
          <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="number"
              name="id"
              placeholder="Product ID"
              value={formData.id}
              onChange={handleInputChange}
              required
              disabled={!!editingId}
              style={
                editingId
                  ? { backgroundColor: "#e9ecef", cursor: "not-allowed" }
                  : {}
              }
            />
            <input
              type="text"
              name="name"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <input
              type="number"
              name="price"
              placeholder="Price"
              step="0.01"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleInputChange}
              required
            />
            <button type="submit" className="btn-primary">
              {editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ id: "", name: "", price: "", description: "" });
                  setMessage("");
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="list-section">
          <div className="list-header">
            <h2>Product List</h2>
            <div className="search-container">
              <input
                type="text"
                className="search-input"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyPress}
              />
              <button className="btn-search" onClick={handleSearchClick}>
                Search
              </button>
              {activeSearch && (
                <button
                  className="btn-secondary"
                  style={{ marginLeft: "5px" }}
                  onClick={() => {
                    setSearchTerm("");
                    setActiveSearch("");
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="product-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div key={product.id} className="product-card">
                  <h3>
                    {product.name}{" "}
                    <span style={{ fontSize: "0.6em", color: "#666" }}>
                      (ID: {product.id})
                    </span>
                  </h3>
                  <p className="price">Rs.{product.price}</p>
                  <p>{product.description}</p>
                  <div className="card-actions">
                    <button
                      onClick={() => handleEdit(product)}
                      className="btn-edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>No products found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
