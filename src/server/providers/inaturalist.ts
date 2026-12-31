export interface INaturalistTaxonData {
  taxonId?: number;
  scientificName?: string;
  preferredCommonName?: string;
  observationsCount?: number;
  wikipediaUrl?: string;
  wikipediaSummary?: string;
  conservationStatus?: string;
  photoUrl?: string;
  photoAttribution?: string;
}

const IUCN_STATUS_MAP: Record<string, string> = {
  LC: 'Least Concern',
  NT: 'Near Threatened',
  VU: 'Vulnerable',
  EN: 'Endangered',
  CR: 'Critically Endangered',
  EW: 'Extinct in the Wild',
  EX: 'Extinct',
  DD: 'Data Deficient',
  NE: 'Not Evaluated',
};

export class INaturalistProvider {
  public name = 'iNaturalist Biodiversity Engine';
  public id = 'inaturalist';

  private cache: Map<string, { data: INaturalistTaxonData | null; timestamp: number }> = new Map();
  private readonly CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache

  public isEnabled(): boolean {
    return process.env.INATURALIST_ENABLED !== 'false';
  }

  /**
   * Look up supplementary biodiversity information from iNaturalist.
   * This is used purely as an educational enrichment source, not as an image classifier.
   */
  public async getTaxonInfo(query: string): Promise<INaturalistTaxonData | null> {
    if (!this.isEnabled() || !query || query.trim().length < 2) {
      return null;
    }

    const cleanQuery = query.trim().toLowerCase();

    // Check cache
    const cached = this.cache.get(cleanQuery);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.data;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const url = `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(cleanQuery)}&locale=en&per_page=1`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'DandelionNatureApp/1.0 (https://dandelion.nature; info@dandelion.nature)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        return null;
      }

      const json = await res.json();
      const results = json.results;

      if (!Array.isArray(results) || results.length === 0) {
        this.cache.set(cleanQuery, { data: null, timestamp: Date.now() });
        return null;
      }

      const taxon = results[0];

      // Extract conservation status
      let conservationStatus: string | undefined = undefined;
      if (taxon.conservation_status?.status_name) {
        conservationStatus = taxon.conservation_status.status_name;
      } else if (taxon.conservation_status?.status) {
        const code = String(taxon.conservation_status.status).toUpperCase();
        conservationStatus = IUCN_STATUS_MAP[code] || code;
      } else if (taxon.threatened) {
        conservationStatus = 'Threatened';
      }

      // Clean HTML from wikipedia summary if present
      let wikipediaSummary: string | undefined = undefined;
      if (taxon.wikipedia_summary) {
        wikipediaSummary = taxon.wikipedia_summary.replace(/<[^>]*>/g, '').trim();
      }

      const data: INaturalistTaxonData = {
        taxonId: taxon.id,
        scientificName: taxon.name,
        preferredCommonName: taxon.preferred_common_name,
        observationsCount: typeof taxon.observations_count === 'number' ? taxon.observations_count : undefined,
        wikipediaUrl: taxon.wikipedia_url || undefined,
        wikipediaSummary,
        conservationStatus,
        photoUrl: taxon.default_photo?.medium_url || taxon.default_photo?.url || undefined,
        photoAttribution: taxon.default_photo?.attribution || undefined,
      };

      this.cache.set(cleanQuery, { data, timestamp: Date.now() });
      return data;
    } catch (err: any) {
      clearTimeout(timeout);
      // Non-blocking: fail quietly and cache null temporarily
      this.cache.set(cleanQuery, { data: null, timestamp: Date.now() });
      return null;
    }
  }
}

export const inaturalistProvider = new INaturalistProvider();
