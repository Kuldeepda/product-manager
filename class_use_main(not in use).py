from fastapi import FastAPI
from modals import Product
from database import SessionLocal, engine
import database_modals

app = FastAPI()

database_modals.Base.metadata.create_all(bind=engine)

products=[
    Product(id=1, name="Laptop", price=999.99, description="A high-performance laptop"),
    Product(id=2, name="Smartphone", price=499.99, description="A latest model smartphone"),
    Product(id=3, name="Headphones", price=199.99, description="Noise-cancelling headphones")
]

@app.get("/") #decorator to define a GET endpoint at the root URL
def greet():
    return "Hey here is FastAPI"

@app.get("/products")
def get_all_products():
    return products

@app.get("/product/{id}")

def get_product_by_id(id: int):
    for product in products:
        if product.id ==id:
            return product
    return {"error": "Product not found"}

@app.post("/product")

def add_products(product: Product):
    products.append(product)
