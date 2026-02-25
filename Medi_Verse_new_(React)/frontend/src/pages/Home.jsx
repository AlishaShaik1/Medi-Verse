import React from 'react';
import HeroSection from '../components/HeroSection';
import StatsBar from '../components/StatsBar';
import FeaturesSection from '../components/FeaturesSection';
import AISection from '../components/AISection';
import CTASection from '../components/CTASection';

export default function Home() {
    return (
        <>
            <HeroSection />
            <StatsBar />
            <FeaturesSection />
            <AISection />
            <CTASection />
        </>
    );
}
