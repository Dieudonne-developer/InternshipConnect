const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

/**
 * Internship Connect Rwanda - PowerPoint Presentation Generator
 * 
 * This script creates a comprehensive presentation covering:
 * - Project Overview
 * - Architecture & Technology Stack
 * - Core Features & Modules
 * - User Roles & Capabilities
 * - Technical Implementation
 * - Security Features
 * - Future Enhancements
 */

// Colors matching the design system
const COLORS = {
    primary: '2563EB',      // Blue-600
    secondary: '8B5CF6',     // Purple-600
    success: '10B981',      // Green-500
    warning: 'F59E0B',      // Orange-500
    error: 'EF4444',        // Red-500
    accent: '06B6D4',       // Cyan-500
    dark: '1F2937',         // Gray-800
    light: 'F3F4F6',        // Gray-100
};

function createPresentation() {
    const presentation = new pptxgen();

    // Set presentation properties
    presentation.author = 'Internship Connect Rwanda Team';
    presentation.company = 'MIFOTRA e-Recruitment';
    presentation.title = 'Internship Connect Rwanda Platform';
    presentation.subject = 'Nationwide Internship Ecosystem Platform';
    presentation.layout = 'LAYOUT_WIDE';

    // Define slide master
    presentation.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 });
    
    // ===================================================================================
    // SLIDE 1: Title Slide
    // ===================================================================================
    const titleSlide = presentation.addSlide();
    titleSlide.background = { color: COLORS.primary };
    titleSlide.addText('Internship Connect Rwanda', {
        x: 0.5,
        y: 2,
        w: 12.33,
        h: 1,
        fontSize: 48,
        fontFace: 'Arial',
        bold: true,
        color: 'FFFFFF',
        align: 'center',
    });
    titleSlide.addText('A Comprehensive Nationwide Internship Platform', {
        x: 0.5,
        y: 3.2,
        w: 12.33,
        h: 0.6,
        fontSize: 28,
        fontFace: 'Arial',
        color: 'E0E7FF',
        align: 'center',
    });
    titleSlide.addText('Connecting Students, Companies, Schools & Administrators', {
        x: 0.5,
        y: 5,
        w: 12.33,
        h: 0.5,
        fontSize: 20,
        fontFace: 'Arial',
        color: 'FFFFFF',
        align: 'center',
    });
    titleSlide.addText(`Generated: ${new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    })}`, {
        x: 0.5,
        y: 6.8,
        w: 12.33,
        h: 0.5,
        fontSize: 14,
        fontFace: 'Arial',
        color: 'BDDBFF',
        align: 'center',
    });

    // ===================================================================================
    // SLIDE 2: Project Overview
    // ===================================================================================
    const overviewSlide = presentation.addSlide();
    overviewSlide.addText('Project Overview', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const overviewItems = [
        'Nationwide internship platform for Rwanda',
        'Inspired by MIFOTRA e-Recruitment workflows',
        'Bridges education and employment gap',
        'Supports thousands of concurrent users',
        'Multi-language support (English, Kinyarwanda, French)',
        'Cloud-ready, scalable architecture',
    ];

    overviewItems.forEach((item, index) => {
        overviewSlide.addText(`• ${item}`, {
            x: 1,
            y: 1.5 + (index * 0.8),
            w: 11.33,
            h: 0.6,
            fontSize: 18,
            fontFace: 'Arial',
            bullet: { type: 'number', code: '1.' },
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 3: Technology Stack
    // ===================================================================================
    const techSlide = presentation.addSlide();
    techSlide.addText('Technology Stack', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const techCategories = [
        { title: 'Frontend', items: 'React 18 + Vite + Tailwind CSS\nResponsive PWA Design' },
        { title: 'Backend', items: 'Node.js + Express.js\nMongoDB Database' },
        { title: 'Real-time', items: 'Socket.IO WebSocket\nLive Notifications' },
        { title: 'Security', items: 'JWT Authentication\nRBAC + Encryption' },
        { title: 'Deployment', items: 'Docker + Compose\nNginx Reverse Proxy' },
    ];

    techCategories.forEach((category, index) => {
        const xPos = 0.5 + ((index % 3) * 4.5);
        const yPos = 1.5 + (Math.floor(index / 3) * 2.5);
        
        techSlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 4,
            h: 2.2,
            fill: { type: 'solid', color: COLORS.light },
            line: { color: COLORS.primary, width: 2 },
        });

        techSlide.addText(category.title, {
            x: xPos + 0.2,
            y: yPos + 0.3,
            w: 3.6,
            h: 0.5,
            fontSize: 20,
            fontFace: 'Arial',
            bold: true,
            color: COLORS.primary,
        });

        techSlide.addText(category.items, {
            x: xPos + 0.2,
            y: yPos + 0.9,
            w: 3.6,
            h: 1.1,
            fontSize: 14,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 4: Core User Roles
    // ===================================================================================
    const rolesSlide = presentation.addSlide();
    rolesSlide.addText('Core User Roles', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const roles = [
        {
            role: 'Students',
            color: COLORS.primary,
            features: ['Browse & search internships', 'AI-powered recommendations', 'Application tracking', 'Direct messaging']
        },
        {
            role: 'Companies',
            color: COLORS.success,
            features: ['Post internships', 'Manage applications', 'Interview scheduling', 'Analytics dashboard']
        },
        {
            role: 'Schools/Universities',
            color: COLORS.secondary,
            features: ['Student verification', 'Application endorsement', 'Progress tracking', 'Reports & analytics']
        },
        {
            role: 'Administrators',
            color: COLORS.error,
            features: ['User approval', 'Content moderation', 'Platform analytics', 'System configuration']
        },
    ];

    roles.forEach((role, index) => {
        const xPos = 0.5 + ((index % 2) * 6.5);
        const yPos = 1.2 + (Math.floor(index / 2) * 2.8);

        // Role header
        rolesSlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 6,
            h: 0.5,
            fill: { type: 'solid', color: role.color },
            line: { color: role.color, width: 1 },
        });

        rolesSlide.addText(role.role, {
            x: xPos + 0.2,
            y: yPos + 0.1,
            w: 5.6,
            h: 0.4,
            fontSize: 18,
            fontFace: 'Arial',
            bold: true,
            color: 'FFFFFF',
        });

        // Features
        role.features.forEach((feature, i) => {
            rolesSlide.addText(`✓ ${feature}`, {
                x: xPos + 0.4,
                y: yPos + 0.7 + (i * 0.45),
                w: 5.2,
                h: 0.4,
                fontSize: 13,
                fontFace: 'Arial',
                color: COLORS.dark,
            });
        });
    });

    // ===================================================================================
    // SLIDE 5: Key Features
    // ===================================================================================
    const featuresSlide = presentation.addSlide();
    featuresSlide.addText('Key Platform Features', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const features = [
        '🎯 AI-Powered Matching Algorithms',
        '💬 Real-time Messaging System',
        '🔒 Advanced Security & RBAC',
        '📊 Comprehensive Analytics',
        '📱 Mobile-First Responsive Design',
        '🚀 Fraud Detection System',
        '📧 Email Notifications',
        '📄 Document Upload & Management',
        '🔍 Advanced Search & Filtering',
        '📈 Progress Tracking',
    ];

    features.forEach((feature, index) => {
        const xPos = 1;
        const yPos = 1.5 + (index % 5) * 1.1;
        
        featuresSlide.addText(feature, {
            x: xPos,
            y: yPos,
            w: 6,
            h: 0.8,
            fontSize: 18,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 6: Architecture Overview
    // ===================================================================================
    const archSlide = presentation.addSlide();
    archSlide.addText('System Architecture', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    // Architecture layers
    const layers = [
        { name: 'Client Layer', tech: 'React.js + Tailwind CSS', y: 1.3 },
        { name: 'API Layer', tech: 'Express.js + JWT Auth', y: 2.5 },
        { name: 'Business Logic', tech: 'Node.js Services', y: 3.7 },
        { name: 'Data Layer', tech: 'MongoDB + Mongoose ODM', y: 4.9 },
        { name: 'Real-time Layer', tech: 'Socket.IO WebSockets', y: 6.1 },
    ];

    layers.forEach((layer, index) => {
        const color = index % 2 === 0 ? COLORS.primary : COLORS.secondary;
        
        archSlide.addShape(presentation.ShapeType.roundRect, {
            x: 2,
            y: layer.y,
            w: 9.33,
            h: 1,
            fill: { type: 'solid', color: color },
            line: { color: color, width: 2 },
        });

        archSlide.addText(layer.name, {
            x: 2.3,
            y: layer.y + 0.2,
            w: 3,
            h: 0.4,
            fontSize: 18,
            fontFace: 'Arial',
            bold: true,
            color: 'FFFFFF',
        });

        archSlide.addText(layer.tech, {
            x: 5.5,
            y: layer.y + 0.2,
            w: 5.5,
            h: 0.4,
            fontSize: 14,
            fontFace: 'Arial',
            color: 'FFFFFF',
            italic: true,
        });
    });

    // ===================================================================================
    // SLIDE 7: Database Schema
    // ===================================================================================
    const schemaSlide = presentation.addSlide();
    schemaSlide.addText('Database Collections', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const collections = [
        '👤 Users (Base user authentication)',
        '🎓 Students (Academic profiles & skills)',
        '🏢 Companies (Business profiles)',
        '🏫 Schools (Institution profiles)',
        '👨‍💼 Admins (System administrators)',
        '💼 Internships (Job postings)',
        '📄 Applications (Student applications)',
        '💬 Messages (Direct messaging)',
        '🔔 Notifications (Real-time alerts)',
        '🎫 Support Tickets (Help desk)',
    ];

    collections.forEach((collection, index) => {
        const xPos = 0.8;
        const yPos = 1.5 + (index % 5) * 1.1;
        
        schemaSlide.addText(collection, {
            x: xPos,
            y: yPos,
            w: 11.73,
            h: 0.9,
            fontSize: 16,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 8: Security Features
    // ===================================================================================
    const securitySlide = presentation.addSlide();
    securitySlide.addText('Security & Compliance', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    securitySlide.addShape(presentation.ShapeType.roundRect, {
        x: 0.8,
        y: 1.5,
        w: 5.5,
        h: 5,
        fill: { type: 'solid', color: COLORS.light },
        line: { color: COLORS.primary, width: 2 },
    });

    securitySlide.addText('Security Features', {
        x: 1,
        y: 1.8,
        w: 5.1,
        h: 0.5,
        fontSize: 22,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const securityFeatures = [
        '✓ Role-Based Access Control (RBAC)',
        '✓ JWT Token Authentication',
        '✓ Bcrypt Password Hashing',
        '✓ Rate Limiting & DDoS Protection',
        '✓ Input Validation & Sanitization',
        '✓ Data Encryption for Sensitive Data',
        '✓ Audit Logging',
        '✓ Two-Factor Authentication Support',
    ];

    securityFeatures.forEach((feature, index) => {
        securitySlide.addText(feature, {
            x: 1.2,
            y: 2.5 + (index * 0.65),
            w: 4.9,
            h: 0.6,
            fontSize: 14,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    securitySlide.addShape(presentation.ShapeType.roundRect, {
        x: 7,
        y: 1.5,
        w: 5.5,
        h: 5,
        fill: { type: 'solid', color: COLORS.light },
        line: { color: COLORS.success, width: 2 },
    });

    securitySlide.addText('Compliance Standards', {
        x: 7.2,
        y: 1.8,
        w: 5.1,
        h: 0.5,
        fontSize: 22,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.success,
    });

    const compliance = [
        '✓ GDPR Compliance',
        '✓ Rwanda Data Protection Laws',
        '✓ MIFOTRA e-Recruitment Standards',
        '✓ ISO 27001 Guidelines',
        '✓ OWASP Security Best Practices',
        '✓ WCAG 2.1 AA Accessibility',
        '✓ Regular Security Audits',
        '✓ Penetration Testing',
    ];

    compliance.forEach((item, index) => {
        securitySlide.addText(item, {
            x: 7.4,
            y: 2.5 + (index * 0.65),
            w: 5.1,
            h: 0.6,
            fontSize: 14,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 9: Deployment Architecture
    // ===================================================================================
    const deploySlide = presentation.addSlide();
    deploySlide.addText('Deployment & Scalability', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const deploymentInfo = [
        {
            title: 'Docker Containerization',
            items: ['Multi-container setup', 'Frontend, Backend, MongoDB', 'Nginx reverse proxy', 'Easy deployment & scaling']
        },
        {
            title: 'Load Balancing',
            items: ['Horizontal scaling support', 'Multiple backend instances', 'Session management', 'Resource optimization']
        },
        {
            title: 'Cloud-Ready',
            items: ['Kubernetes compatible', 'Auto-scaling support', 'CDN integration', 'Global distribution']
        },
        {
            title: 'Monitoring',
            items: ['Real-time analytics', 'Performance tracking', 'Error logging', 'User activity monitoring']
        },
    ];

    deploymentInfo.forEach((info, index) => {
        const xPos = 0.5 + ((index % 2) * 6.5);
        const yPos = 1.3 + (Math.floor(index / 2) * 2.8);

        deploySlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 6,
            h: 2.5,
            fill: { type: 'solid', color: COLORS.light },
            line: { color: COLORS.primary, width: 2 },
        });

        deploySlide.addText(info.title, {
            x: xPos + 0.2,
            y: yPos + 0.3,
            w: 5.6,
            h: 0.5,
            fontSize: 18,
            fontFace: 'Arial',
            bold: true,
            color: COLORS.primary,
        });

        info.items.forEach((item, i) => {
            deploySlide.addText(`• ${item}`, {
                x: xPos + 0.3,
                y: yPos + 0.9 + (i * 0.35),
                w: 5.4,
                h: 0.35,
                fontSize: 13,
                fontFace: 'Arial',
                color: COLORS.dark,
            });
        });
    });

    // ===================================================================================
    // SLIDE 10: Key Statistics
    // ===================================================================================
    const statsSlide = presentation.addSlide();
    statsSlide.addText('Platform Statistics & Capabilities', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const statistics = [
        { label: 'Concurrent Users', value: '1000+', color: COLORS.primary },
        { label: 'Internships', value: 'Unlimited', color: COLORS.success },
        { label: 'Uptime Target', value: '99.9%', color: COLORS.secondary },
        { label: 'Response Time', value: '<500ms', color: COLORS.accent },
        { label: 'Supported Languages', value: '3', color: COLORS.warning },
        { label: 'User Roles', value: '4', color: COLORS.error },
    ];

    statistics.forEach((stat, index) => {
        const xPos = 0.8 + ((index % 3) * 4);
        const yPos = 1.5 + (Math.floor(index / 3) * 2.3);

        statsSlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 3.5,
            h: 1.8,
            fill: { type: 'solid', color: stat.color },
            line: { color: stat.color, width: 2 },
        });

        statsSlide.addText(stat.value, {
            x: xPos + 0.2,
            y: yPos + 0.3,
            w: 3.1,
            h: 0.7,
            fontSize: 32,
            fontFace: 'Arial',
            bold: true,
            color: 'FFFFFF',
            align: 'center',
        });

        statsSlide.addText(stat.label, {
            x: xPos + 0.2,
            y: yPos + 1.1,
            w: 3.1,
            h: 0.5,
            fontSize: 14,
            fontFace: 'Arial',
            color: 'FFFFFF',
            align: 'center',
        });
    });

    // ===================================================================================
    // SLIDE 11: Project Timeline
    // ===================================================================================
    const timelineSlide = presentation.addSlide();
    timelineSlide.addText('Development Timeline', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const timeline = [
        { phase: 'Phase 1: Requirements Gathering', duration: '3.5 weeks', months: 'April' },
        { phase: 'Phase 2: System Design', duration: '4.5 weeks', months: 'May-June' },
        { phase: 'Phase 3: Frontend Development', duration: '4.5 weeks', months: 'June-July' },
        { phase: 'Phase 4: Backend Development', duration: '5 weeks', months: 'June-July' },
        { phase: 'Phase 5: Database Implementation', duration: '3.5 weeks', months: 'July' },
        { phase: 'Phase 6: Integration & Testing', duration: '2 weeks', months: 'August' },
        { phase: 'Phase 7: Documentation', duration: '1 week', months: 'August' },
    ];

    const startX = 1;
    const barHeight = 0.6;
    const totalWidth = 10;
    const spacing = 0.2;

    timeline.forEach((item, index) => {
        const yPos = 1.8 + (index * 0.9);
        const width = parseFloat(item.duration) * 0.5;
        
        // Phase bar
        const color = index % 2 === 0 ? COLORS.primary : COLORS.secondary;
        timelineSlide.addShape(presentation.ShapeType.roundRect, {
            x: startX,
            y: yPos,
            w: Math.max(width, 2),
            h: barHeight,
            fill: { type: 'solid', color: color },
            line: { color: color, width: 1 },
        });

        // Phase label
        timelineSlide.addText(item.phase, {
            x: startX + 0.2,
            y: yPos + 0.05,
            w: Math.max(width - 0.4, 1.6),
            h: 0.3,
            fontSize: 12,
            fontFace: 'Arial',
            bold: true,
            color: 'FFFFFF',
        });

        timelineSlide.addText(`${item.duration} | ${item.months}`, {
            x: startX + 0.2,
            y: yPos + 0.35,
            w: Math.max(width - 0.4, 1.6),
            h: 0.2,
            fontSize: 10,
            fontFace: 'Arial',
            color: 'E0E7FF',
        });
    });

    // ===================================================================================
    // SLIDE 12: Key Benefits
    // ===================================================================================
    const benefitsSlide = presentation.addSlide();
    benefitsSlide.addText('Platform Benefits', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const benefits = [
        {
            title: 'For Students',
            icon: '🎓',
            items: ['Easy internship discovery', 'AI-powered recommendations', 'Streamlined applications', 'Direct company communication']
        },
        {
            title: 'For Companies',
            icon: '🏢',
            items: ['Wide talent pool access', 'Automated candidate screening', 'Hiring analytics', 'Reduced recruitment costs']
        },
        {
            title: 'For Schools',
            icon: '🏫',
            items: ['Student tracking & verification', 'Industry connections', 'Graduate employment data', 'Partnership opportunities']
        },
        {
            title: 'For Government',
            icon: '🇷🇼',
            items: ['National employment data', 'Economic development insights', 'Skills gap analysis', 'Policy decision support']
        },
    ];

    benefits.forEach((benefit, index) => {
        const xPos = 0.5 + ((index % 2) * 6.5);
        const yPos = 1.2 + (Math.floor(index / 2) * 2.6);

        benefitsSlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 6,
            h: 2.4,
            fill: { type: 'solid', color: COLORS.light },
            line: { color: COLORS.primary, width: 2 },
        });

        // Icon
        benefitsSlide.addText(benefit.icon, {
            x: xPos + 0.2,
            y: yPos + 0.2,
            w: 0.8,
            h: 0.5,
            fontSize: 36,
            fontFace: 'Arial',
        });

        // Title
        benefitsSlide.addText(benefit.title, {
            x: xPos + 1.2,
            y: yPos + 0.3,
            w: 4.6,
            h: 0.4,
            fontSize: 18,
            fontFace: 'Arial',
            bold: true,
            color: COLORS.primary,
        });

        // Items
        benefit.items.forEach((item, i) => {
            benefitsSlide.addText(`• ${item}`, {
                x: xPos + 0.3,
                y: yPos + 0.9 + (i * 0.35),
                w: 5.4,
                h: 0.3,
                fontSize: 13,
                fontFace: 'Arial',
                color: COLORS.dark,
            });
        });
    });

    // ===================================================================================
    // SLIDE 13: Technical Highlights
    // ===================================================================================
    const techHighlightsSlide = presentation.addSlide();
    techHighlightsSlide.addText('Technical Highlights', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const highlights = [
        '⚡ RESTful API with Express.js',
        '📱 Progressive Web App (PWA)',
        '🎨 Tailwind CSS utility-first styling',
        '🔄 Real-time updates with Socket.IO',
        '🗄️ NoSQL MongoDB with Mongoose ODM',
        '🔐 JWT-based stateless authentication',
        '📊 Advanced analytics & reporting',
        '🤖 AI matching algorithms',
        '📧 Automated email notifications',
        '🔍 Full-text search capabilities',
        '📤 File upload & management',
        '🌐 Multi-language support',
    ];

    highlights.forEach((highlight, index) => {
        const xPos = 0.8;
        const yPos = 1.5 + (index % 6) * 0.95;
        
        techHighlightsSlide.addText(highlight, {
            x: xPos,
            y: yPos,
            w: 11.73,
            h: 0.8,
            fontSize: 16,
            fontFace: 'Arial',
            color: COLORS.dark,
        });
    });

    // ===================================================================================
    // SLIDE 14: Future Roadmap
    // ===================================================================================
    const roadmapSlide = presentation.addSlide();
    roadmapSlide.addText('Future Enhancements', {
        x: 0.5,
        y: 0.3,
        w: 12.33,
        h: 0.6,
        fontSize: 36,
        fontFace: 'Arial',
        bold: true,
        color: COLORS.primary,
    });

    const futureFeatures = [
        {
            title: 'Mobile Applications',
            items: ['Native iOS app', 'Native Android app', 'Offline mode support']
        },
        {
            title: 'Advanced AI Features',
            items: ['Chatbot support', 'Automated interviews', 'Skills gap analysis']
        },
        {
            title: 'Integration Extensions',
            items: ['MIFOTRA API integration', 'LinkedIn integration', 'Payroll system integration']
        },
        {
            title: 'Performance & Scale',
            items: ['Microservices architecture', 'CDN implementation', 'Redis caching layer']
        },
    ];

    futureFeatures.forEach((feature, index) => {
        const xPos = 0.5 + ((index % 2) * 6.5);
        const yPos = 1.2 + (Math.floor(index / 2) * 2.8);

        roadmapSlide.addShape(presentation.ShapeType.roundRect, {
            x: xPos,
            y: yPos,
            w: 6,
            h: 2.4,
            fill: { type: 'solid', color: COLORS.light },
            line: { color: COLORS.success, width: 2 },
        });

        roadmapSlide.addText(feature.title, {
            x: xPos + 0.2,
            y: yPos + 0.3,
            w: 5.6,
            h: 0.5,
            fontSize: 18,
            fontFace: 'Arial',
            bold: true,
            color: COLORS.success,
        });

        feature.items.forEach((item, i) => {
            roadmapSlide.addText(`• ${item}`, {
                x: xPos + 0.3,
                y: yPos + 0.9 + (i * 0.45),
                w: 5.4,
                h: 0.4,
                fontSize: 14,
                fontFace: 'Arial',
                color: COLORS.dark,
            });
        });
    });

    // ===================================================================================
    // SLIDE 15: Conclusion & Thank You
    // ===================================================================================
    const conclusionSlide = presentation.addSlide();
    conclusionSlide.background = { color: COLORS.primary };

    conclusionSlide.addText('Summary', {
        x: 0.5,
        y: 1,
        w: 12.33,
        h: 0.6,
        fontSize: 42,
        fontFace: 'Arial',
        bold: true,
        color: 'FFFFFF',
        align: 'center',
    });

    const summaryPoints = [
        'Comprehensive nationwide internship platform',
        'AI-powered matching and recommendations',
        'Real-time collaboration & messaging',
        'Secure, scalable, and production-ready',
        'Built for Rwanda\'s digital transformation',
    ];

    summaryPoints.forEach((point, index) => {
        conclusionSlide.addText(`✓ ${point}`, {
            x: 2,
            y: 2.2 + (index * 0.7),
            w: 9.33,
            h: 0.6,
            fontSize: 20,
            fontFace: 'Arial',
            bold: true,
            color: 'FFFFFF',
        });
    });

    conclusionSlide.addText('Thank You!', {
        x: 0.5,
        y: 6,
        w: 12.33,
        h: 0.8,
        fontSize: 48,
        fontFace: 'Arial',
        bold: true,
        color: 'FFFFFF',
        align: 'center',
    });

    conclusionSlide.addText('Internship Connect Rwanda', {
        x: 0.5,
        y: 6.8,
        w: 12.33,
        h: 0.4,
        fontSize: 18,
        fontFace: 'Arial',
        color: 'BDDBFF',
        align: 'center',
    });

    // ===================================================================================
    // Generate the presentation
    // ===================================================================================
    
    const fileName = `Internship_Connect_Rwanda_Presentation_${new Date().toISOString().split('T')[0]}.pptx`;
    const filePath = path.join(__dirname, fileName);

    console.log('📊 Generating PowerPoint presentation...');
    console.log('⏳ Please wait...');

    return presentation.writeFile({ fileName }).then(() => {
        console.log('✅ Presentation created successfully!');
        console.log(`📄 File: ${fileName}`);
        console.log(`📁 Location: ${path.resolve(fileName)}`);
        console.log(`📊 Total slides: 15`);
        console.log(`📅 Generated: ${new Date().toLocaleString()}`);
        console.log('\n🎉 Presentation is ready to use!');
    }).catch((error) => {
        console.error('❌ Error creating presentation:', error);
        throw error;
    });
}

// Run the presentation generator
createPresentation();



