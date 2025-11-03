const mongoose = require('mongoose');

// Import all models
const Agent = require('../models/Agent');
const AnalysisFramework = require('../models/AnalysisFramework');
const AstrologyRule = require('../models/AstrologyRule');
const AstrologySource = require('../models/AstrologySource');
const Kundali = require('../models/Kundali');
const RawInputData = require('../models/RawInputData');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

async function displayAllSchemas() {
    try {
        // Function to format schema paths
        const formatSchema = (schema, indent = 0) => {
            const spaces = ' '.repeat(indent);
            let output = '';
            
            Object.keys(schema.paths).forEach(path => {
                const config = schema.paths[path];
                
                if (config.schema) {
                    output += `${spaces}${path}: {\n`;
                    output += formatSchema(config.schema, indent + 2);
                    output += `${spaces}}\n`;
                } else {
                    let type = config.instance;
                    if (Array.isArray(config.options.type)) {
                        type = `[${config.options.type[0].name || config.options.type[0]}]`;
                    }
                    
                    const required = config.options.required ? ' (required)' : '';
                    const ref = config.options.ref ? ` (ref: ${config.options.ref})` : '';
                    const defaultValue = config.options.default ? ` (default: ${config.options.default})` : '';
                    
                    output += `${spaces}${path}: ${type}${required}${ref}${defaultValue}\n`;
                }
            });
            
            return output;
        };

        // Array of all models with their names
        const models = [
            { name: 'Agent', model: Agent },
            { name: 'Analysis Framework', model: AnalysisFramework },
            { name: 'Astrology Rule', model: AstrologyRule },
            { name: 'Astrology Source', model: AstrologySource },
            { name: 'Kundali', model: Kundali },
            { name: 'Raw Input Data', model: RawInputData },
            { name: 'Subscription', model: Subscription },
            { name: 'User', model: User }
        ];

        // Display schema for each model
        for (const { name, model } of models) {
            console.log(`\n${name} Schema Structure:`);
            console.log('='.repeat(name.length + 16));
            console.log(formatSchema(model.schema));
        }

    } catch (error) {
        console.error('Error displaying schemas:', error);
    }
}

// Connect to MongoDB and display schemas
mongoose.connect('mongodb://localhost:27017/n1_astro_collector')
    .then(() => {
        console.log('Connected to MongoDB');
        return displayAllSchemas();
    })
    .then(() => mongoose.disconnect())
    .catch(err => {
        console.error('Error:', err);
        mongoose.disconnect();
    });