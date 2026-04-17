import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    
    // Auth Validation Route Level
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { fileName, data } = await req.json();

    if (!fileName || !data) {
      return NextResponse.json({ error: "No file or data provided" }, { status: 400 });
    }

    // Insert spreadsheet safely into DB
    const { data: insertedData, error: dbError } = await supabase
      .from('spreadsheets')
      .insert([
        {
          user_id: user.id,
          file_name: fileName,
          data: data, // JSONB structure directly injected
        }
      ])
      .select('id')
      .single();

    if (dbError) {
      console.error("DB Insert Error", dbError);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    return NextResponse.json({ spreadsheetId: insertedData.id });
  } catch (err) {
    console.error("Upload error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
