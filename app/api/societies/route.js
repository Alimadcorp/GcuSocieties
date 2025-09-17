import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import { nanoid } from 'nanoid';
import { validateAdminAuth } from '@/app/lib/auth';

let redis = Redis.fromEnv();
let KEY = "societies";

export async function GET() {
  try {
    let societiesList = await redis.lrange(KEY, 0, -1);
    
    let societies = societiesList
      .filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name));
    
    return NextResponse.json(societies);
  } catch (error) {
    console.error('Error fetching societies:', error);
    return NextResponse.json({ error: "Failed to fetch societies" }, { status: 500 });
  }
}

export async function POST(req) {
  // Check admin authentication
  if (!validateAdminAuth(req.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let society = await req.json();

    let id = society.id || nanoid(9);

    if (!/^[a-z0-9]{3,9}$/.test(id)) {
      return NextResponse.json(
        { error: "Invalid society ID format. Use 3-9 lowercase letters or numbers." },
        { status: 400 }
      );
    }

    let existingSocieties = await redis.lrange(KEY, 0, -1);
    let exists = existingSocieties.some(item => {
      try {
        let parsed = (item);
        return parsed.id === id;
      } catch (e) {
        return false;
      }
    });

    if (exists) {
      return NextResponse.json(
        { error: "Society ID already exists" },
        { status: 400 }
      );
    }

    // Basic validation
    if (!society.name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!society.short_description?.trim()) return NextResponse.json({ error: "Short description is required" }, { status: 400 });
    if (!society.category?.trim()) return NextResponse.json({ error: "Category is required" }, { status: 400 });

    // Length validations
    if (society.name.trim().length > 100) return NextResponse.json({ error: "Name too long" }, { status: 400 });
    if (society.short_description.trim().length > 200) return NextResponse.json({ error: "Short description too long" }, { status: 400 });
    if (society.category.trim().length > 50) return NextResponse.json({ error: "Category too long" }, { status: 400 });
    if (society.description?.length > 2000) return NextResponse.json({ error: "Description too long" }, { status: 400 });

    // Clean events data if present
    let events = [];
    if (society.events) {
      if (!Array.isArray(society.events)) return NextResponse.json({ error: "Events must be an array" }, { status: 400 });
      
      events = society.events.map(event => {
        if (!event.name?.trim()) throw new Error("Event name required");
        if (!event.venue?.trim()) throw new Error("Event venue required");
        if (!event.start_date) throw new Error("Event start date required");

        let start = new Date(event.start_date);
        let end = event.end_date ? new Date(event.end_date) : null;
        
        if (isNaN(start.getTime())) throw new Error("Invalid start date");
        if (end && isNaN(end.getTime())) throw new Error("Invalid end date");
        if (end && end < start) throw new Error("End date before start date");

        return {
          name: event.name.trim(),
          venue: event.venue.trim(),
          start_date: start.toISOString(),
          end_date: end?.toISOString() || null
        };
      });
    }

    // Clean president list if present
    let presidentList = [];
    if (society.president_list) {
      if (!Array.isArray(society.president_list)) return NextResponse.json({ error: "President list must be an array" }, { status: 400 });
      
      let validRoles = ['president', 'vice president', 'secretary', 'treasurer', 'member'];
      
      presidentList = society.president_list.map(member => {
        if (!member.name?.trim()) throw new Error("Member name required");
        if (!member.contact?.trim()) throw new Error("Member contact required");
        if (!member.role?.trim()) throw new Error("Member role required");

        let role = member.role.toLowerCase().trim();
        if (!validRoles.includes(role)) {
          throw new Error(`Invalid role. Must be: ${validRoles.join(', ')}`);
        }

        return {
          name: member.name.trim(),
          contact: member.contact.trim(),
          role: role
        };
      });
    }

    // Create clean society object
    let cleanSociety = {
      id,
      name: society.name.trim(),
      short_description: society.short_description.trim(),
      description: society.description?.trim() || "",
      category: society.category.trim(),
      image: society.image || "",
      theme_color: society.theme_color || "#1e1e1e",
      events,
      president_list: presidentList,
      created_at: new Date().toISOString()
    };

    // Add to Redis list
    await redis.rpush(KEY, JSON.stringify(cleanSociety));
    
    return NextResponse.json(cleanSociety);
  } catch (error) {
    console.error('Error creating society:', error);
    return NextResponse.json(
      { error: "Failed to add society" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  // Check admin authentication
  if (!validateAdminAuth(req.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let { id } = await req.json();
    
    if (!id) {
      return NextResponse.json({ error: "Society ID is required" }, { status: 400 });
    }

    // Get all societies
    let societies = await redis.lrange(KEY, 0, -1);
    
    // Find the index of the society to delete
    let indexToDelete = -1;
    for (let i = 0; i < societies.length; i++) {
      try {
        let society = (societies[i]);
        if (society.id === id) {
          indexToDelete = i;
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (indexToDelete === -1) {
      return NextResponse.json({ error: "Society not found" }, { status: 404 });
    }

    // Remove the society from the list
    await redis.lrem(KEY, 1, societies[indexToDelete]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete society" },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  // Check admin authentication
  if (!validateAdminAuth(req.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let updates = await req.json();
    let { id } = updates;
    
    if (!id) {
      return NextResponse.json({ error: "Society ID is required" }, { status: 400 });
    }

    // Get all societies
    let societies = await redis.lrange(KEY, 0, -1);
    
    // Find the society to update
    let indexToUpdate = -1;
    let existingSociety = null;
    
    for (let i = 0; i < societies.length; i++) {
      try {
        let society = (societies[i]);
        if (society.id === id) {
          indexToUpdate = i;
          existingSociety = society;
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (!existingSociety) {
      return NextResponse.json({ error: "Society not found" }, { status: 404 });
    }

    // Update and validate fields
    let updatedSociety = {
      ...existingSociety,
      ...updates,
      id, // Ensure ID doesn't change
      updated_at: new Date().toISOString()
    };

    // Validate required fields
    if (!updatedSociety.name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!updatedSociety.short_description?.trim()) return NextResponse.json({ error: "Short description is required" }, { status: 400 });
    if (!updatedSociety.category?.trim()) return NextResponse.json({ error: "Category is required" }, { status: 400 });

    // Remove old version and add updated version
    await redis.lset(KEY, indexToUpdate, JSON.stringify(updatedSociety));
    
    return NextResponse.json(updatedSociety);
  } catch (error) {
    console.error('Error updating society:', error);
    return NextResponse.json({ error: "Failed to update society" }, { status: 500 });
  }
}
