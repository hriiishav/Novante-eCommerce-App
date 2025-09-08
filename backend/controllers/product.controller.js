import Product from "../models/product.model.js";
import cloudinary from "../lib/cloudinary.js";

export const getAllProducts = async (req,res) => {
  try{
    const products= await Product.find({}); // An empty filter object {} means "match everything" or "find all documents with no specific conditions.
    res.json({products});
  }
  catch(error){
    console.log("Error in getAllProducts controller",error.message);
    res.status(500).json({message: "Server error" , error:error.message});
  }
};
export const getFeaturedProducts = async (req,res) => {
  try {
    // first check if featured prods are already present in the redis
    let featuredProducts= await redis.get("featured_products");
    if(featuredProducts){
      return res.json(JSON.parse(featuredProducts)) // parsing as they are stored in string format
    }
    // if not in redis then fetch from mongoose
    // .lean() returns plain js obj instead of a mongoDB doc , which is good for performance
    featuredProducts=await Product.find({isFeatured:true}).lean();
    if(!featuredProducts){
      return res.status(404).json({message: "No featured products found"});
    }

    // store in redis for future access
    await redis.set("featured_products",JSON.stringify(featuredProducts));
    res.json(featuredProducts);
  } catch (error) {
    console.log("Error in getFeaturedProducts controller",error.message);
    res.status(500).json({message:"Server Error", error:error.message});
  }
};

// function to save in the DB and also create and store images in the cloudinary bucket
export const createProduct=async(req,res) => {
  try {
    const {name,description,price,image,category} = req.body;

    let cloudinaryResponse=null
    if(image){
      cloudinaryResponse=await cloudinary.uploader.upload(image,{folder:"products"})
    }

    const product = await Product.create({
      name,
      description,
      price,
      image: cloudinaryResponse?.secure_url ? cloudinaryResponse.secure_url : "", // image: cloudinaryResponse?.secure_url || "",
      category
    })

    res.status(201).json(product);
  } catch (error) {
    console.log("Error in createProduct controller",error.message);
    res.status(500).json({message:"Server error",error:error.message});
  }
}
// when we delete procuct , we delete it from DB as well as the image from cloudinary
export const deleteProduct = async (req,res) => {
  try {
    const product=await Product.findById(req.params.id);
    if(!product){
      return res.status(404).json({message : "Product not found "});
    }
    
    if(product.image){
      const publicId=product.image.split("/").pop().split(".")[0];
      try {
        await cloudinary.uploader.destroy(`products/${publicId}`);
        console.log("Deleted image from cloudinary")
      } catch (error) {
        console.log("Error deleting image from clodinary",error);
      }
    }
    await Product.findByIdAndDelete(req.params.id);
    res.json({message: "Product deleted successfully"});
  } catch (error) {
    console.log("Error in deleteProduct controller",error.message)
    res.status(500).json({message: "server error", error : error.message});
  }
}

export const getRecommendedProducts = async (req,res) => {
  try {
    const products= await Product.aggregate([
      {
        $sample:{size:3} // randomly selects 3 products
      },
      {
        $project:{ // reshapes the product to only send the required attributes
          _id:1, // a value of 1 means include this field , 0 would mean dont include
          name:1,
          description:1,
          image:1,
          price:1
        }
      }
    ])
    res.json(products);
  } catch (error) {
    console.log("Error in getRecommendedProducts controller", error.message);
    res.status(500).json({message: "Server error", error:error.message});
  }
}

export const getProductsByCategory =async (req,res) =>{
  try {
    const {category}=req.params;
    const products=await Product.find({category});
    res.json(products);
  } catch (error) {
    console.log("Error in the getProductsByCategory controller", error.message);
    res.status(500).json({message:"Server error",error:error.message});
  }
}
export const toggleFeaturedProduct = async(req,res) => { // also communicate with redis , becoz we were storing featured prods in redis itself
  try {
    const product=await Product.findById(req.params.id);
    if(!product) return res.status(404).json({message:"Product not found"});
    else{
      product.isFeatured=!product.isFeatured;
      const updatedProduct= await product.save();
      await updateFeaturedProductsCache(); // update in redis
      res.json(updatedProduct);
    }
  } catch (error) {
    console.log("Error in toggleFeaturedProduct controller", error.message);
    res.status(500).json({message : "Server error", error:error.message});
  }
};

async function updateFeaturedProductsCache() {
  try {
    const featuredProducts= await Product.find({isFeatured: true}).lean();
    await redis.set("featured_products",JSON.stringify(featuredProducts));
  } catch (error) {
    console.log("Error in update cache function");
    res.status(500).json({message : "Error in server", error: error.message});
  }
};