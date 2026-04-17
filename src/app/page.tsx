"use client"

import { useState } from "react"
import Upload from "@/components/upload"
import Chat from "@/components/chat"
import { TableProperties } from "lucide-react"

export default function Home() {
  const [sheetData, setSheetData] = useState<any[] | null>(null)
  const [sheetContext, setSheetContext] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleDataParsed = (data: any[], name: string) => {
    setSheetData(data)
    setFileName(name)
    // Limit to the first 1000 rows to prevent blowing up the token context
    const limitedData = data.slice(0, 1000)
    setSheetContext(JSON.stringify(limitedData))
  }

  const handleClearContext = () => {
    setSheetData(null)
    setSheetContext(null)
    setFileName(null)
  }

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/30 text-foreground overflow-hidden">
      {/* Decorative Blob */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      <main className="max-w-7xl mx-auto p-4 md:p-8 h-screen flex flex-col pt-8 space-y-6 z-10 relative">
        <header className="flex items-center gap-3 pb-4 border-b border-border/50 shrink-0">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <TableProperties className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">DataTalk IA</h1>
            <p className="text-sm text-muted-foreground">
              Converta planilhas em conversas
            </p>
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
          {/* Left Panel: Upload & Preview */}
          <div className="flex flex-col gap-6 overflow-hidden">
            <div className="bg-card w-full rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col min-h-[300px] transition-all">
              <div className="p-6 shrink-0 border-b border-border/50">
                <h2 className="text-lg font-semibold mb-4">Fonte de Dados</h2>
                <Upload onDataParsed={handleDataParsed} />
              </div>

              {/* Data Preview Area */}
              <div className="flex-1 p-0 overflow-auto bg-background/50 relative">
                {!sheetData ? (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm p-4 text-center">
                    Faça o upload para visualizar os dados
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-sm">
                        Preview ({sheetData.length} linhas geradas)
                      </h3>
                      <button
                        onClick={handleClearContext}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Remover arquivo
                      </button>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-card text-muted-foreground sticky top-0 shadow-sm border-b border-border">
                          <tr>
                            {Object.keys(sheetData[0] || {}).map((key, i) => (
                              <th
                                key={key}
                                className="px-4 py-3 font-medium whitespace-nowrap"
                              >
                                {key}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sheetData.slice(0, 5).map((row, index) => (
                            <tr
                              key={index}
                              className="bg-background border-b border-border last:border-0 hover:bg-card/50 transition-colors"
                            >
                              {Object.values(row).map((val: any, colIdx) => (
                                <td
                                  key={colIdx}
                                  className="px-4 py-2 whitespace-nowrap max-w-[200px] truncate"
                                >
                                  {val?.toString() || "-"}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {sheetData.length > 5 && (
                        <div className="p-3 text-center text-xs text-muted-foreground bg-card/30">
                          Exibindo as primeiras 5 linhas. As primeiras 1000
                          linhas foram enviadas ao contexto da IA.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Chat interface */}
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 flex flex-col h-full overflow-hidden">
            <Chat
              sheetContext={sheetContext}
              onClearContext={handleClearContext}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
