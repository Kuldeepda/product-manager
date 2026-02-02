from fastapi import Depends,FastAPI
from modals import Product
from database import SessionLocal, engine
import database_modals
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)


database_modals.Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

products=[
    Product(id=1, name="Laptop", price=999.99, description="A high-performance laptop"),
    Product(id=2, name="Smartphone", price=499.99, description="A latest model smartphone"),
    Product(id=3, name="Headphones", price=199.99, description="Noise-cancelling headphones")
]

#This function initially populates the database with predefined products
def init_db():  #here we cant use dependencies like db:session=Depends(get_db) because this is  not an endpoint function it can use in http request only
    db=SessionLocal() # we should create a new session instance directly without using dependencies
    count=db.query(database_modals.Product).count()
    if count==0:
        for product in products:
            db_product = database_modals.Product(**product.model_dump()   #model_dump() converts the Pydantic model instance into a dictionary and ** unpacks the dictionary so that its key-value pairs can be passed as keyword arguments to the Product constructor
                                                 )
        db.add(db_product)
    db.commit()
init_db()

@app.get("/") #decorator to define a GET endpoint at the root URL
def greet():
    return "Hey here is FastAPI"

@app.get("/products")
def get_all_products(db:Session=Depends(get_db)):
    db_products=db.query(database_modals.Product).all()
    return db_products

@app.get("/product/{id}")

def get_product_by_id(id: int,db:Session=Depends(get_db)):
    db_products=db.query(database_modals.Product).filter(database_modals.Product.id==id).first()
    if db_products:
        return db_products
    return {"error": "Product not found"}

@app.post("/product")

def add_products(product: Product,db:Session=Depends(get_db)):
    db_product = database_modals.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    return {"message": "Product added successfully"}

@app.put("/product/{id}")

def update_product(id:int, updated_product:Product, db:Session=Depends(get_db)):
    db_product=db.query(database_modals.Product).filter(database_modals.Product.id==id).first()
    if db_product:
        db_product.name=updated_product.name
        db_product.price=updated_product.price
        db_product.description=updated_product.description
        db.commit()
        return {"message": "Product updated successfully"}
    return {"error": "Product not found"}

@app.delete("/product/{id}")

def delete_product(id:int, db:Session=Depends(get_db)):
    db_product=db.query(database_modals.Product).filter(database_modals.Product.id==id).first()

    db.delete(db_product)
    db.commit()
