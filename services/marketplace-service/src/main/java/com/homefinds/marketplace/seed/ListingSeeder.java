package com.homefinds.marketplace.seed;

import com.homefinds.marketplace.entity.ListingEntity;
import com.homefinds.marketplace.repository.ListingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@Profile("!test")
public class ListingSeeder implements CommandLineRunner {

    private final ListingRepository listingRepository;

    public ListingSeeder(ListingRepository listingRepository) {
        this.listingRepository = listingRepository;
    }

    @Override
    public void run(String... args) {
        if (listingRepository.count() > 0) return;

        List<ListingEntity> seeds = List.of(
                item("solid-oak-reading-armchair", "Solid Oak Reading Armchair",
                        "Hand-finished solid oak armchair with woven linen cushion. Comfortable, sturdy frame with gentle patina.",
                        "Furniture", "sell", 8500, null, "LIKE_NEW", "Bengaluru", "560001",
                        List.of("/images/items/solid-oak-armchair.jpg", "/images/hero-living.jpg")),
                item("walnut-study-desk-rent", "Minimalist Walnut Study Desk",
                        "Spacious work-from-home desk available for monthly rental. Ideal for remote stays.",
                        "Furniture", "rent", 950, "MONTH", "GOOD", "Bengaluru", "560034",
                        List.of("/images/items/walnut-study-desk.jpg", "/images/hero-living.jpg")),
                item("pine-bookshelf-donate", "Three-Tier Pine Bookshelf",
                        "Clean three-tier pine shelf ready for a new home. Free pickup from Indiranagar.",
                        "Furniture", "donate", 0, null, "GOOD", "Bengaluru", "560038",
                        List.of("/images/items/pine-bookshelf.jpg", "/images/hero-living.jpg")),
                item("fluted-ceramic-brass-lamp", "Fluted Ceramic & Brass Table Lamp",
                        "Warm ambient bedside lamp with brushed brass neck and linen shade.",
                        "Lighting", "sell", 2400, null, "LIKE_NEW", "Mumbai", "400001",
                        List.of("/images/items/ceramic-brass-lamp.jpg", "/images/hero-living.jpg")),
                item("floor-arc-lamp-rent", "Matte Black Arc Floor Lamp",
                        "Tall living-room arc lamp available for weekly or monthly rent.",
                        "Lighting", "rent", 350, "MONTH", "GOOD", "Mumbai", "400050",
                        List.of("/images/items/arc-floor-lamp.jpg", "/images/hero-living.jpg")),
                item("stoneware-dinner-set-6pc", "Artisanal Stoneware Dinnerware (6-Piece)",
                        "Speckled matte stoneware plates and bowls, dishwasher and microwave safe.",
                        "Kitchen & Dining", "sell", 1800, null, "NEW_WITH_TAGS", "Delhi", "110001",
                        List.of("/images/items/stoneware-dinnerware.jpg", "/images/items/gooseneck-kettle.jpg")),
                item("pour-over-kettle-donate", "Stainless Gooseneck Pour-Over Kettle",
                        "Works cleanly on induction and gas stoves. Giving away after upgrading.",
                        "Kitchen & Dining", "donate", 0, null, "GOOD", "Delhi", "110016",
                        List.of("/images/items/gooseneck-kettle.jpg", "/images/items/stoneware-dinnerware.jpg")),
                item("terracotta-sculpted-vase", "Sculpted Matte Ceramic Vase",
                        "Hand-thrown neutral vase for dried botanicals or fresh stems.",
                        "Home Decor", "sell", 750, null, "LIKE_NEW", "Pune", "411001",
                        List.of("/images/items/sculpted-ceramic-vase.jpg", "/images/hero-living.jpg")),
                item("framed-botanical-print-donate", "Oak-Framed Botanical Print",
                        "24x18 inch minimalist botanical illustration behind anti-glare glass.",
                        "Home Decor", "donate", 0, null, "GOOD", "Pune", "411004",
                        List.of("/images/items/botanical-print.jpg", "/images/hero-living.jpg")),
                item("modular-canvas-storage-cubes", "Set of 4 Woven Storage Bins",
                        "Breathable cotton-canvas bins with leather handles, collapsible.",
                        "Storage & Organization", "sell", 1200, null, "LIKE_NEW", "Hyderabad", "500001",
                        List.of("/images/items/seagrass-baskets.jpg", "/images/hero-living.jpg")),
                item("linen-throw-blanket", "Woven Organic Cotton Throw",
                        "Soft stone-washed cotton throw blanket for sofa or bed.",
                        "Textiles & Rugs", "sell", 1100, null, "NEW_WITH_TAGS", "Chennai", "600001",
                        List.of("/images/items/cotton-throw.jpg", "/images/hero-living.jpg")),
                item("hand-tufted-wool-runner-rent", "Hand-Tufted Jute & Wool Runner",
                        "Hallway runner rug available for short-term home staging or rental.",
                        "Textiles & Rugs", "rent", 400, "MONTH", "GOOD", "Bengaluru", "560008",
                        List.of("/images/items/jute-wool-runner.jpg", "/images/hero-living.jpg")),
                item("hepa-air-purifier-rent", "Compact HEPA Air Purifier",
                        "Quiet bedroom air purifier with fresh filter installed. Monthly rent option.",
                        "Appliances", "rent", 650, "MONTH", "LIKE_NEW", "Gurugram", "122001",
                        List.of("/images/items/hepa-air-purifier.jpg", "/images/hero-living.jpg")),
                item("ceramic-planter-trio-donate", "Ceramic Indoor Planter Trio",
                        "Three matte planters with drainage trays, cleaned and ready.",
                        "Garden & Patio", "donate", 0, null, "GOOD", "Bengaluru", "560025",
                        List.of("/images/items/ceramic-planters.jpg", "/images/hero-living.jpg")),
                item("ergonomic-task-chair-sell", "Mesh Ergonomic Home Office Chair",
                        "Adjustable lumbar support and armrests. Well-maintained for 1 year.",
                        "Office & Study", "sell", 5200, null, "GOOD", "Noida", "201301",
                        List.of("/images/items/ergonomic-chair.jpg", "/images/hero-living.jpg")),
                item("bamboo-monitor-riser-donate", "Bamboo Dual-Screen Monitor Riser",
                        "Sturdy desk shelf with pen slot and keyboard tuck space.",
                        "Office & Study", "donate", 0, null, "GOOD", "Mumbai", "400076",
                        List.of("/images/items/bamboo-monitor-riser.jpg", "/images/hero-living.jpg")),
                item("teak-kids-study-table-rent", "Adjustable Kids Teak Study Table",
                        "Height-adjustable solid wood study table for growing learners.",
                        "Kids & Nursery", "rent", 500, "MONTH", "LIKE_NEW", "Bengaluru", "560042",
                        List.of("/images/items/kids-study-table.jpg", "/images/hero-living.jpg")),
                item("nursery-wooden-rocker-sell", "Solid Beech Nursery Rocker",
                        "Gentle curved rocker with washable cream cushion.",
                        "Kids & Nursery", "sell", 6800, null, "GOOD", "Hyderabad", "500081",
                        List.of("/images/items/nursery-rocker.jpg", "/images/hero-living.jpg")),
                item("brass-entryway-mirror-sell", "Arched Brushed Brass Wall Mirror",
                        "Clean distortion-free glass with subtle brushed brass frame.",
                        "Home Decor", "sell", 3200, null, "LIKE_NEW", "Delhi", "110048",
                        List.of("/images/items/brass-wall-mirror.jpg", "/images/hero-living.jpg")),
                item("espresso-grinder-sell", "Conical Burr Coffee Grinder",
                        "Consistent grind settings for espresso and pour-over.",
                        "Appliances", "sell", 4100, null, "GOOD", "Pune", "411007",
                        List.of("/images/items/burr-grinder.jpg", "/images/hero-living.jpg")),
                item("walnut-accent-bench-sell", "Walnut Entryway Bench",
                        "Sleek bench with lower shoe rack, solid walnut finish.",
                        "Furniture", "sell", 6400, null, "LIKE_NEW", "Bengaluru", "560001",
                        List.of("/images/items/walnut-bench.jpg", "/images/hero-living.jpg"))
        );

        listingRepository.saveAll(seeds);
    }

    private ListingEntity item(
            String slug, String title, String description, String category, String type,
            int price, String rentPeriod, String condition, String city, String pincode, List<String> media
    ) {
        ListingEntity l = new ListingEntity();
        l.setSlug(slug);
        l.setTitle(title);
        l.setDescription(description);
        l.setCategory(category);
        l.setType(type);
        l.setPrice(BigDecimal.valueOf(price));
        l.setRentPeriod(rentPeriod);
        l.setCondition(condition);
        l.setCity(city);
        l.setPincode(pincode);
        l.setMediaUrls(media);
        l.setSellerId("seed-community-seller");
        l.setSellerName("Aarav Mehta");
        l.setSellerCity(city);
        l.setSellerVerified(true);
        l.setStatus("ACTIVE");
        return l;
    }
}
