const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const csvParser = require('csv-parser');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json());
const upload = multer({ dest: 'uploads/' });
const secret = 'secret-key-change-me';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
});

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, unique: true },
  password: DataTypes.STRING,
});

const Rate = sequelize.define('Rate', {
  rateId: { type: DataTypes.STRING, primaryKey: true },
  serviceCategory: DataTypes.STRING,
  serviceName: DataTypes.STRING,
  clientName: DataTypes.STRING,
  rateType: DataTypes.STRING,
  standardRate: DataTypes.FLOAT,
  discountedRate: DataTypes.FLOAT,
  effectiveStartDate: DataTypes.DATE,
  effectiveEndDate: DataTypes.DATE,
  status: DataTypes.STRING,
  notes: DataTypes.TEXT,
});

const BoqItem = sequelize.define('BoqItem', {
  itemId: { type: DataTypes.STRING, primaryKey: true },
  level: DataTypes.INTEGER,
  parentId: DataTypes.STRING,
  itemDescription: DataTypes.STRING,
  qty: DataTypes.FLOAT,
  unit: DataTypes.STRING,
  rateId: DataTypes.STRING,
  discountPercent: DataTypes.FLOAT,
  unitRate: DataTypes.FLOAT,
  lineTotal: DataTypes.FLOAT,
  notes: DataTypes.TEXT,
  serviceCategory: DataTypes.STRING,
});

sequelize.sync({ force: true }).then(async () => {
  console.log('DB synced');
  // Seed sample data
  await Rate.bulkCreate([
    { rateId: 'R001', serviceCategory: 'Civil', serviceName: 'Excavation', clientName: 'Generic', rateType: 'Hourly', standardRate: 150, discountedRate: 135, effectiveStartDate: new Date('2025-11-01'), effectiveEndDate: new Date('2026-11-01'), status: 'Active', notes: 'Earthworks' },
    { rateId: 'R002', serviceCategory: 'Demolition', serviceName: 'Site Clearance', clientName: 'Generic', rateType: 'Per m2', standardRate: 1350, discountedRate: 1200, effectiveStartDate: new Date('2025-11-01'), effectiveEndDate: new Date('2026-11-01'), status: 'Active', notes: 'Timber structures' },
    { rateId: 'R003', serviceCategory: 'Environmental', serviceName: 'Waste Management', clientName: 'Generic', rateType: 'Fixed Project', standardRate: 10000, discountedRate: 9000, effectiveStartDate: new Date('2025-11-01'), effectiveEndDate: new Date('2026-11-01'), status: 'Active', notes: 'Hazardous waste' },
    { rateId: 'R004', serviceCategory: 'Asbestos', serviceName: 'Removal', clientName: 'Generic', rateType: 'Hourly', standardRate: 200, discountedRate: 180, effectiveStartDate: new Date('2025-11-01'), effectiveEndDate: new Date('2026-11-01'), status: 'Active', notes: 'Licensed only' },
  ]);
  await BoqItem.bulkCreate([
    { itemId: 'I001', level: 1, parentId: '', itemDescription: 'Site Preparation', qty: 1, unit: 'ls', rateId: '', discountPercent: 0, unitRate: 0, lineTotal: 30000, notes: '', serviceCategory: 'Civil' },
    { itemId: 'I002', level: 2, parentId: 'I001', itemDescription: 'Excavation', qty: 200, unit: 'm3', rateId: 'R001', discountPercent: 0, unitRate: 150, lineTotal: 30000, notes: '', serviceCategory: 'Civil' },
  ]);
});

const units = ['ls', 'm3', 'm2', 'bags', 'each', 'hr', 'day', 'm'];

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    jwt.verify(token, secret);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ username, password: hashed });
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: 'Username taken' });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ username }, secret, { expiresIn: '1h' });
  res.json({ token });
});

app.get('/units', authMiddleware, (req, res) => res.json(units));

app.get('/rates', authMiddleware, async (req, res) => res.json(await Rate.findAll()));

app.post('/rates', authMiddleware, async (req, res) => {
  try {
    const rate = await Rate.create(req.body);
    res.json(rate);
  } catch (e) {
    res.status(400).json({ error: 'Duplicate Rate ID' });
  }
});

app.put('/rates/:id', authMiddleware, async (req, res) => {
  await Rate.update(req.body, { where: { rateId: req.params.id } });
  res.json({ success: true });
});

app.delete('/rates/:id', authMiddleware, async (req, res) => {
  await Rate.destroy({ where: { rateId: req.params.id } });
  res.json({ success: true });
});

app.get('/boq', authMiddleware, async (req, res) => res.json(await BoqItem.findAll()));

app.post('/boq', authMiddleware, async (req, res) => {
  try {
    const item = await BoqItem.create(req.body);
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: 'Duplicate Item ID' });
  }
});

app.put('/boq/:id', authMiddleware, async (req, res) => {
  await BoqItem.update(req.body, { where: { itemId: req.params.id } });
  res.json({ success: true });
});

app.delete('/boq/:id', authMiddleware, async (req, res) => {
  await BoqItem.destroy({ where: { itemId: req.params.id } });
  res.json({ success: true });
});

app.get('/dashboard', authMiddleware, async (req, res) => {
  const rates = await Rate.findAll();
  const boq = await BoqItem.findAll();
  const totalBidValue = boq.reduce((sum, i) => sum + (i.lineTotal || 0), 0);
  const boqItemCount = boq.length;
  const hourlyRates = rates.filter(r => r.rateType === 'Hourly').map(r => r.standardRate || 0);
  const avgHourlyRate = hourlyRates.length ? hourlyRates.reduce((a, b) => a + b, 0) / hourlyRates.length : 0;
  const today = new Date();
  const thirtyDays = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const expiringRates = rates.filter(r => new Date(r.effectiveEndDate) <= thirtyDays).length;
  const invalidRateIds = boq.filter(i => !rates.find(r => r.rateId === i.rateId)).map(i => i.itemId);
  res.json({ totalBidValue, boqItemCount, avgHourlyRate, expiringRates, invalidRateIds });
});

app.post('/import-boq', authMiddleware, upload.single('file'), (req, res) => {
  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csvParser())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      for (const row of results) {
        try {
          await BoqItem.create({
            itemId: row['Item ID'],
            level: parseInt(row.Level),
            parentId: row['Parent ID'],
            itemDescription: row['Item Description'],
            qty: parseFloat(row.Qty),
            unit: row.Unit,
            rateId: row['Rate ID'],
            discountPercent: parseFloat(row['Discount %']),
            unitRate: parseFloat(row['Unit Rate']),
            lineTotal: parseFloat(row['Line Total']),
            notes: row.Notes,
            serviceCategory: row['Service Category'],
          });
        } catch {}
      }
      fs.unlinkSync(req.file.path);
      res.json({ success: true });
    });
});

app.listen(5000, () => console.log('Backend on port 5000'));