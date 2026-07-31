import React from 'react'
import Hero from '../components/Hero'
import Highlight from '../components/HighLights.js';
import FeaturedProducts from "../components/FeaturedProducts.js"


function Home() {
  return (
    <div>
        <Hero/>
        <div className='p-8'>
            <Highlight/>
        <FeaturedProducts/>

        </div>
        
    </div>
  )
}

export default Home