const User = require('../models/User');
const Incident = require('../models/Incident');

const seedData = async () => {
  try {
    const connection = require('mongoose').connection;
    if (!['127.0.0.1','localhost','::1'].includes(connection.host) || !/^(cochacity_(demo|test).*|test)$/.test(connection.name)) throw new Error('Seed permitido únicamente en MongoDB local con base cochacity_demo o cochacity_test');
    const Category = require('../models/Category');
    for (const [code,name] of Object.entries({potholes:'Baches',street_lights:'Luminarias',green_areas:'Áreas verdes',garbage:'Basura',water:'Agua',infrastructure:'Infraestructura'})) await Category.updateOne({code}, {$setOnInsert:{code,name,active:true}}, {upsert:true});
    console.log('Preparando datos de demostración de cochaYa!...');

    const citizen = await User.findOne({email:'maria.garcia@email.com'}) || await User.create({
      name: 'María García López',
      email: 'maria.garcia@email.com',
      password: 'password123',
      role: 'citizen',
    });

    const technician = await User.findOne({email:'carlos.mendoza@cochacity.gov'}) || await User.create({
      name: 'Carlos Mendoza',
      email: 'carlos.mendoza@cochacity.gov',
      password: 'password123',
      role: 'technician',
    });

    const admin = await User.findOne({email:'admin@cochacity.bo'}) || await User.create({
      name: 'Ana Rodríguez Pérez',
      email: 'admin@cochacity.bo',
      password: 'password123',
      role: 'admin',
    });

    const Team = require('../models/Team');
    const team = await Team.findOne({name:'[DEMO] Mantenimiento urbano'}) || await Team.create({name:'[DEMO] Mantenimiento urbano',members:[technician._id],updatedBy:admin._id});
    const records = [
      {
        title: 'Gran hueco en Av. Villazón',
        description: 'Hueco de aproximadamente 1 metro de diámetro en el carril principal. Peligroso para vehículos y motociclistas.',
        category: 'potholes',
        priority: 'high',
        status: 'in_progress',
        latitude: -17.3833,
        longitude: -66.1667,
        image: 'https://images.unsplash.com/photo-1515162816-e9cf48f7c7d3?w=800',
        reportedBy: citizen._id,
      },
      {
        title: 'Poste de luz no funciona',
        description: 'El poste de luz #4567 en la Plazuela Sucre no enciende desde hace una semana. Punto peligroso nocturno.',
        category: 'street_lights',
        priority: 'medium',
        status: 'pending',
        latitude: -17.3912,
        longitude: -66.1578,
        image: 'https://images.unsplash.com/photo-1509493945332-c91f265a2c5f?w=800',
        reportedBy: citizen._id,
      },
      {
        title: 'Área verde sin mantenimiento',
        description: 'El parque de la zona Este tiene pasto excesivamente alto y arbustos sin podar. Posible foco de dengue.',
        category: 'green_areas',
        priority: 'low',
        status: 'resolved',
        latitude: -17.3745,
        longitude: -66.1456,
        image: 'https://images.unsplash.com/photo-1518531933037-91b2f5d226cc?w=800',
        reportedBy: citizen._id,
      },
      {
        title: 'Fuga de agua en Av. Barcelona',
        description: 'Tubería rota que causa pérdida considerable de agua y charco permanente. Riesgo en estructura vial.',
        category: 'water',
        priority: 'high',
        status: 'pending',
        latitude: -17.3789,
        longitude: -66.1621,
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800',
        reportedBy: citizen._id,
      },
    ];
    for (const record of records) {
      record.title = '[DEMO] ' + record.title;
      record.demoPublic = true;
      const fs = require('node:fs'); const path = require('node:path');
      const fixture = path.join(__dirname,'../../docs/fixtures/evidencia-demo.png');
      if(fs.existsSync(fixture)) record.image = 'data:image/png;base64,' + fs.readFileSync(fixture).toString('base64');
      record.images = [record.image];
      record.location = { type: 'Point', coordinates: [record.longitude, record.latitude] };
      record.history = [{ event: 'created', status: 'pending', note: 'Datos sintéticos de demostración', changedBy: citizen._id }];
      if (record.status !== 'pending') {
        record.assignedTo = technician._id; record.assignedTeam = team._id;
        record.history.push({ event: 'assignment', status: 'pending', assignee: technician._id, note: 'Asignación demo', changedBy: admin._id });
        record.history.push({ event: 'transition', previousStatus: 'pending', status: 'in_progress', note: 'Inspección demo', changedBy: technician._id });
        if (record.status === 'resolved') record.history.push({ event: 'transition', previousStatus: 'in_progress', status: 'resolved', note: 'Resultado sintético demo', evidence: [record.image], changedBy: technician._id });
      }
      if (!await Incident.exists({title:record.title,reportedBy:citizen._id})) {
        const {storePhotos,discard}=require('../lib/photos');const createdFiles=[];
        try { if(record.image.startsWith('data:')) {const refs=await storePhotos([record.image],createdFiles);record.image=refs[0];record.images=refs;for(const event of record.history)if(event.evidence?.length)event.evidence=refs;}await Incident.create(record); }catch(e){await discard(createdFiles);throw e;}
      }
      else await Incident.updateOne({title:record.title,reportedBy:citizen._id},{$set:{demoPublic:true}});
    }

    console.log('Seed data successfully inserted!');
  } catch (error) {
    throw error;
  }
};

module.exports = seedData;
