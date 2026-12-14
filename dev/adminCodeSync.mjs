import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const CITY_NAME_TO_ID = {
  Mangalore: 'city-mangalore',
  Udupi: 'city-udupi',
  Moodbidri: 'city-moodbidri',
  Karkala: 'city-karkala',
};

const CITY_ID_TO_NAME = {
  'city-mangalore': 'Mangalore',
  'city-udupi': 'Udupi',
  'city-moodbidri': 'Moodbidri',
  'city-karkala': 'Karkala',
};

const UPLOAD_FOLDER_MAP = {
  destinations: 'explore',
  explore: 'explore',
  restaurants: 'hotels',
  hotels: 'hotels',
  events: 'events',
};

const VALID_DEST_CATEGORIES = new Set(['Nature', 'Culture', 'History']);
const VALID_CROWD_LEVELS = new Set(['Low', 'Moderate', 'High', 'Very High']);
const VALID_CROWD_STATUSES = new Set(['active', 'flagged', 'expired', 'removed']);
const VALID_REVIEW_STATUSES = new Set(['published', 'hidden']);
const VALID_TARGET_TYPES = new Set(['destination', 'restaurant', 'hotel']);

function formatStringLiteral(value) {
  const escaped = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
  return `'${escaped}'`;
}

function isSimplePrimitiveArray(arr) {
  return (
    arr.length <= 8 &&
    arr.every(
      (item) =>
        item === null ||
        typeof item === 'string' ||
        typeof item === 'number' ||
        typeof item === 'boolean'
    )
  );
}

function formatKey(key) {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : formatStringLiteral(key);
}

function toTsLiteral(value, indentLevel = 0, eol = '\n') {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return formatStringLiteral(value);
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '0';
  if (typeof value === 'boolean') return value ? 'true' : 'false';

  const indent = '  '.repeat(indentLevel);
  const childIndent = '  '.repeat(indentLevel + 1);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (isSimplePrimitiveArray(value)) {
      return `[${value.map((item) => toTsLiteral(item, 0, eol)).join(', ')}]`;
    }
    const items = value
      .map((item) => `${childIndent}${toTsLiteral(item, indentLevel + 1, eol)},`)
      .join(eol);
    return `[${eol}${items}${eol}${indent}]`;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return '{}';
    const props = entries
      .map(([k, v]) => `${childIndent}${formatKey(k)}: ${toTsLiteral(v, indentLevel + 1, eol)},`)
      .join(eol);
    return `{${eol}${props}${eol}${indent}}`;
  }

  return 'null';
}

function toNullableString(val) {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

function toNullableNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function normalizeDestination(item) {
  const name = String(item?.name || '').trim();
  const city = String(item?.city || 'Mangalore').trim();
  const location = String(item?.location || city).trim();
  const desc = String(item?.description ?? item?.desc ?? '').trim();
  const category = VALID_DEST_CATEGORIES.has(item?.category) ? item.category : 'Nature';

  const rawImage = String(item?.image_url ?? item?.localImage ?? '').trim();
  const rawOnline = String(item?.online_image_url ?? item?.onlineImage ?? '').trim();

  const localImage = rawImage && !rawImage.startsWith('http') ? rawImage : '';
  const onlineImage =
    rawOnline || (rawImage.startsWith('http') ? rawImage : '');

  const openingHours = String(item?.opening_hours ?? item?.openingHours ?? '').trim();
  const entryFee = String(item?.entry_fee ?? item?.entryFee ?? '').trim();
  const googleMapsUrl = String(item?.google_maps_url ?? item?.googleMapsUrl ?? '').trim();
  const defaultMapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(`${name}, ${location}`)}`;

  const out = {};
  if (item?.id) out.id = String(item.id);
  out.name = name;
  out.desc = desc;
  out.location = location;
  out.city = city;
  out.category = category;
  out.localImage = localImage;
  out.onlineImage = onlineImage;
  if (openingHours && openingHours !== '6:00 AM - 6:00 PM') {
    out.openingHours = openingHours;
  }
  if (entryFee && entryFee !== 'Free') {
    out.entryFee = entryFee;
  }
  if (googleMapsUrl && googleMapsUrl !== defaultMapsUrl) {
    out.googleMapsUrl = googleMapsUrl;
  }
  return out;
}

function normalizeRestaurant(item) {
  const city = String(item?.city || CITY_ID_TO_NAME[item?.city_id] || 'Mangalore').trim();
  const cityId = String(item?.city_id || CITY_NAME_TO_ID[city] || 'city-mangalore').trim();
  const out = {
    id: String(item?.id || `rest-${Date.now()}`),
    city_id: cityId,
    city,
    name: String(item?.name || '').trim(),
    cuisine: toNullableString(item?.cuisine),
    rating: Number.isFinite(Number(item?.rating)) ? Number(item.rating) : 4.5,
    price_range: String(item?.price_range || '₹₹'),
    is_local_favorite: Boolean(item?.is_local_favorite),
    icon: String(item?.icon || '🍽️'),
    address: toNullableString(item?.address),
    phone: toNullableString(item?.phone),
    google_maps_url: toNullableString(item?.google_maps_url),
    image_url: toNullableString(item?.image_url),
  };
  const description = toNullableString(item?.description);
  if (description) out.description = description;
  out.opening_hours = item?.opening_hours && typeof item.opening_hours === 'object' ? item.opening_hours : null;
  return out;
}

function normalizeHotel(item) {
  const city = String(item?.city || CITY_ID_TO_NAME[item?.city_id] || 'Mangalore').trim();
  const cityId = String(item?.city_id || CITY_NAME_TO_ID[city] || 'city-mangalore').trim();
  return {
    id: String(item?.id || `hotel-${Date.now()}`),
    city_id: cityId,
    city,
    name: String(item?.name || '').trim(),
    type: String(item?.type || 'Mid-Range'),
    icon: String(item?.icon || '🏨'),
    rating: Number.isFinite(Number(item?.rating)) ? Number(item.rating) : 4.2,
    price_per_night_min: Number.isFinite(Number(item?.price_per_night_min))
      ? Number(item.price_per_night_min)
      : 1000,
    price_per_night_max: Number.isFinite(Number(item?.price_per_night_max))
      ? Number(item.price_per_night_max)
      : 2500,
    currency: String(item?.currency || '₹'),
    address: String(item?.address || city).trim(),
    phone: toNullableString(item?.phone),
    website_url: toNullableString(item?.website_url),
    google_maps_url: toNullableString(item?.google_maps_url),
    image_url: toNullableString(item?.image_url),
    latitude: toNullableNumber(item?.latitude),
    longitude: toNullableNumber(item?.longitude),
    amenities: Array.isArray(item?.amenities)
      ? item.amenities.map((a) => String(a).trim()).filter(Boolean)
      : [],
    check_in_time: String(item?.check_in_time || '12:00 PM'),
    check_out_time: String(item?.check_out_time || '11:00 AM'),
    description: toNullableString(item?.description),
    is_student_friendly: Boolean(item?.is_student_friendly),
  };
}

function normalizeEvent(item) {
  return {
    id: String(item?.id || `ev-${Date.now()}`),
    city_id: String(item?.city_id || 'city-mangalore'),
    name: String(item?.name || '').trim(),
    event_type: String(item?.event_type || 'Cultural'),
    event_date: toNullableString(item?.event_date),
    icon: String(item?.icon || '🎭'),
    description: toNullableString(item?.description),
    website_url: toNullableString(item?.website_url),
  };
}

function normalizeCrowdReport(item) {
  const crowdLevel = VALID_CROWD_LEVELS.has(item?.crowd_level) ? item.crowd_level : 'Moderate';
  const status = VALID_CROWD_STATUSES.has(item?.status) ? item.status : 'active';
  return {
    id: String(item?.id || `cr-${Date.now()}`),
    destination_id: toNullableString(item?.destination_id),
    place_name: String(item?.place_name || '').trim(),
    city: String(item?.city || 'Mangalore').trim(),
    user_id: toNullableString(item?.user_id),
    reporter_name: toNullableString(item?.reporter_name),
    crowd_level: crowdLevel,
    waiting_time: toNullableString(item?.waiting_time),
    notes: toNullableString(item?.notes),
    status,
    expires_at: String(item?.expires_at || new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString()),
    created_at: String(item?.created_at || new Date().toISOString()),
  };
}

function normalizeReview(item) {
  const targetType = VALID_TARGET_TYPES.has(item?.target_type) ? item.target_type : 'destination';
  const status = VALID_REVIEW_STATUSES.has(item?.status) ? item.status : 'published';
  const rating = Math.min(5, Math.max(1, Math.round(Number(item?.rating) || 5)));
  const out = {
    id: String(item?.id || `rev-${Date.now()}`),
    user_id: String(item?.user_id || 'admin'),
    author_name: String(item?.author_name || 'Traveler').trim(),
    target_type: targetType,
    target_id: String(item?.target_id || ''),
    target_name: String(item?.target_name || '').trim(),
    rating,
    comment: String(item?.comment || '').trim(),
    status,
    created_at: String(item?.created_at || new Date().toISOString()),
  };
  if (item?.updated_at) out.updated_at = String(item.updated_at);
  return out;
}

const COLLECTION_CONFIG = {
  destinations: {
    relPath: 'src/data/exploreData.ts',
    varName: 'exploreData',
    normalize: normalizeDestination,
  },
  restaurants: {
    relPath: 'src/data/fallbackData.ts',
    varName: 'FALLBACK_RESTAURANTS',
    normalize: normalizeRestaurant,
  },
  hotels: {
    relPath: 'src/data/fallbackData.ts',
    varName: 'FALLBACK_HOTELS',
    normalize: normalizeHotel,
  },
  events: {
    relPath: 'src/data/fallbackData.ts',
    varName: 'FALLBACK_EVENTS',
    normalize: normalizeEvent,
  },
  crowd_reports: {
    relPath: 'src/data/fallbackData.ts',
    varName: 'FALLBACK_CROWD_REPORTS',
    normalize: normalizeCrowdReport,
  },
  reviews: {
    relPath: 'src/data/fallbackData.ts',
    varName: 'FALLBACK_REVIEWS',
    normalize: normalizeReview,
  },
};

function findExportedArrayRange(sourceText, varName, filePath) {
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  for (const stmt of sourceFile.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (
        ts.isIdentifier(decl.name) &&
        decl.name.text === varName &&
        decl.initializer &&
        ts.isArrayLiteralExpression(decl.initializer)
      ) {
        return {
          start: decl.initializer.getStart(sourceFile),
          end: decl.initializer.getEnd(),
        };
      }
    }
  }
  throw new Error(`Could not locate exported array "${varName}" in ${filePath}`);
}

function updateCollectionFile(projectRoot, collectionName, items) {
  const config = COLLECTION_CONFIG[collectionName];
  if (!config) {
    throw new Error(`Unsupported collection: ${collectionName}`);
  }
  if (!Array.isArray(items)) {
    throw new Error(`Items for "${collectionName}" must be an array.`);
  }

  const filePath = path.resolve(projectRoot, config.relPath);
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const eol = sourceText.includes('\r\n') ? '\r\n' : '\n';
  const normalizedItems = items.map(config.normalize);
  const formattedArray = toTsLiteral(normalizedItems, 0, eol);

  const { start, end } = findExportedArrayRange(sourceText, config.varName, filePath);
  const nextSource = sourceText.slice(0, start) + formattedArray + sourceText.slice(end);

  if (nextSource !== sourceText) {
    fs.writeFileSync(filePath, nextSource, 'utf8');
  }

  return config.relPath;
}

export async function handleAdminSyncCode(req, res, projectRoot) {
  if (req.method === 'GET') {
    return res.status(200).json({ available: true, mode: 'dev-fs' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (body.collections && typeof body.collections === 'object') {
      const updatedFiles = new Set();
      for (const [collectionName, items] of Object.entries(body.collections)) {
        if (COLLECTION_CONFIG[collectionName] && Array.isArray(items)) {
          const relPath = updateCollectionFile(projectRoot, collectionName, items);
          updatedFiles.add(relPath);
        }
      }
      return res.status(200).json({ ok: true, files: Array.from(updatedFiles) });
    }

    const { collection, items } = body;
    if (!collection || !COLLECTION_CONFIG[collection]) {
      return res.status(400).json({ error: 'Invalid or missing collection name.' });
    }

    const relPath = updateCollectionFile(projectRoot, collection, items);
    return res.status(200).json({ ok: true, files: [relPath] });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to update source code files.',
    });
  }
}

export async function handleAdminUploadImage(req, res, projectRoot) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { folder, fileName, dataUrl } = body;

    const targetSubfolder = UPLOAD_FOLDER_MAP[String(folder || '').toLowerCase()] || 'explore';
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Invalid image dataUrl.' });
    }

    const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Malformed base64 image payload.' });
    }

    const mimeExt = match[1].toLowerCase().replace('jpeg', 'jpg').replace('svg+xml', 'svg');
    const safeExt = /^[a-z0-9]+$/.test(mimeExt) ? mimeExt : 'jpg';
    const baseName = String(fileName || 'upload')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'upload';

    const finalName = `${baseName}-${Date.now()}.${safeExt}`;
    const targetDir = path.resolve(projectRoot, 'public', 'images', targetSubfolder);
    fs.mkdirSync(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, finalName);
    const buffer = Buffer.from(match[2], 'base64');
    fs.writeFileSync(targetPath, buffer);

    return res.status(200).json({
      ok: true,
      url: `/images/${targetSubfolder}/${finalName}`,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to save uploaded image.',
    });
  }
}
