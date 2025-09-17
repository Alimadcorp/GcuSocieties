import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import { validateAdminAuth } from '@/app/lib/auth';

const redis = Redis.fromEnv();
const KEY = "societies";

export async function GET(req, { params }) {
  // No auth required for GET
  try {
    const { id } = await params;
    
    // Get all societies
    const societies = await redis.lrange(KEY, 0, -1);
    
    // Find the society by ID
    let society = null;
    for (const item of societies) {
      try {
        const parsed = item;
        if (parsed.id === id) {
          society = parsed;
          break;
        }
      } catch (e) {
        console.error('Failed to parse society:', e);
        continue;
      }
    }

    if (!society) {
      return NextResponse.json(
        { error: "Society not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(society);
  } catch (error) {
    console.error('Error fetching society:', error);
    return NextResponse.json(
      { error: "Failed to fetch society" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  // Check admin authentication
  if (!validateAdminAuth(req.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const updates = await req.json();
    
    // Get all societies
    const societies = await redis.lrange(KEY, 0, -1);
    
    // Find the society to update
    let indexToUpdate = -1;
    let existingSociety = null;
    
    for (let i = 0; i < societies.length; i++) {
      try {
        const society = societies[i];
        if (society.id === id) {
          indexToUpdate = i;
          existingSociety = society;
          break;
        }
      } catch (e) {
        console.error('Failed to parse society:', e);
        continue;
      }
    }

    if (!existingSociety) {
      return NextResponse.json(
        { error: "Society not found" },
        { status: 404 }
      );
    }

    // Update and validate fields
    const updatedSociety = {
      ...existingSociety,
      ...updates,
      id, // Ensure ID doesn't change
      updated_at: new Date().toISOString()
    };

    // Basic validation
    if (!updatedSociety.name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!updatedSociety.short_description?.trim()) return NextResponse.json({ error: "Short description is required" }, { status: 400 });
    if (!updatedSociety.category?.trim()) return NextResponse.json({ error: "Category is required" }, { status: 400 });

    // Length validations
    if (updatedSociety.name.trim().length > 100) return NextResponse.json({ error: "Name too long" }, { status: 400 });
    if (updatedSociety.short_description.trim().length > 200) return NextResponse.json({ error: "Short description too long" }, { status: 400 });
    if (updatedSociety.category.trim().length > 50) return NextResponse.json({ error: "Category too long" }, { status: 400 });
    if (updatedSociety.description?.length > 2000) return NextResponse.json({ error: "Description too long" }, { status: 400 });

    // Clean and validate events if present
    if (updatedSociety.events) {
      if (!Array.isArray(updatedSociety.events)) return NextResponse.json({ error: "Events must be an array" }, { status: 400 });
      
      updatedSociety.events = updatedSociety.events.map(event => {
        if (!event.name?.trim()) throw new Error("Event name required");
        if (!event.venue?.trim()) throw new Error("Event venue required");
        if (!event.start_date) throw new Error("Event start date required");

        const start = new Date(event.start_date);
        const end = event.end_date ? new Date(event.end_date) : null;
        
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

    // Clean and validate president list if present
    if (updatedSociety.president_list) {
      if (!Array.isArray(updatedSociety.president_list)) return NextResponse.json({ error: "President list must be an array" }, { status: 400 });
      
      const validRoles = ['president', 'vice president', 'secretary', 'treasurer', 'member'];
      
      updatedSociety.president_list = updatedSociety.president_list.map(member => {
        if (!member.name?.trim()) throw new Error("Member name required");
        if (!member.contact?.trim()) throw new Error("Member contact required");
        if (!member.role?.trim()) throw new Error("Member role required");

        const role = member.role.toLowerCase().trim();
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

    // Update the society in the list
    await redis.lset(KEY, indexToUpdate, JSON.stringify(updatedSociety));
    
    return NextResponse.json(updatedSociety);
  } catch (error) {
    console.error('Error updating society:', error);
    return NextResponse.json(
      { error: error.message || "Failed to update society" },
      { status: 500 }
    );
  }
}
